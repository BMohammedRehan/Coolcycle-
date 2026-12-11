'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { motion } from 'motion/react';
import {
  ArrowUp,
  BrainCircuit,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  LoaderCircle,
  Mic,
  RotateCcw,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachmentType?: 'image' | 'audio' | null;
  imagePreview?: string;
};

type Conversation = {
  id: string;
  title: string;
  updated_at: string;
};

type ImageAttachment = {
  mimeType: 'image/jpeg';
  data: string;
  preview: string;
};

type SpeechResult = {
  isFinal: boolean;
  0: { transcript: string };
};

type SpeechEvent = {
  resultIndex: number;
  results: ArrayLike<SpeechResult>;
};

type SpeechRecognitionError = { error: string };

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: SpeechRecognitionError) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

const starters = [
  'Which AC size fits my room?',
  'Why is my AC showing E6?',
  'How can I lower my electricity bill?',
];

const languages = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'bn-IN', label: 'Bengali' },
  { code: 'ur-PK', label: 'Urdu' },
] as const;

const initialMessage: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hi, I’m CoolBrain. I can help identify components, troubleshoot appliances, and explain cooling systems. What can I solve for you today?',
};

const MAX_IMAGE_BYTES = 1_500_000;
const MAX_SOURCE_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

function toBase64(blob: Blob) {
  return blob.arrayBuffer().then((buffer) => {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return btoa(binary);
  });
}

async function compressImage(file: File): Promise<ImageAttachment> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPEG, PNG, or WebP image.');
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new Error('Choose an image smaller than 12 MB.');
  }

  const bitmap = await createImageBitmap(file);
  try {
    const maxDimension = 1600;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This image could not be prepared.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let quality = 0.78;
    let compressed: Blob | null = null;
    while (quality >= 0.52) {
      compressed = await new Promise((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', quality);
      });
      if (compressed && compressed.size <= MAX_IMAGE_BYTES) break;
      quality -= 0.13;
    }
    if (!compressed || compressed.size > MAX_IMAGE_BYTES) {
      throw new Error('The image could not be compressed small enough.');
    }

    const data = await toBase64(compressed);
    return {
      mimeType: 'image/jpeg',
      data,
      preview: `data:image/jpeg;base64,${data}`,
    };
  } finally {
    bitmap.close();
  }
}

function parseServerSentEvents(frame: string) {
  let event = '';
  const data: string[] = [];
  for (const line of frame.split(/\r?\n/)) {
    if (line.startsWith('event:')) event = line.slice(6).trim();
    if (line.startsWith('data:')) data.push(line.slice(5).trim());
  }
  if (!event || data.length === 0) return null;
  return { event, data: JSON.parse(data.join('\n')) as Record<string, unknown> };
}

export function CoolBrainChat() {
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isAccountStateLoading, setIsAccountStateLoading] = useState(true);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isCopying, setIsCopying] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [image, setImage] = useState<ImageAttachment | null>(null);
  const [language, setLanguage] = useState<string>('en-US');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [notice, setNotice] = useState('');
  const [noticeIsError, setNoticeIsError] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const recordingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  const refreshConversations = useCallback(async () => {
    try {
      const response = await fetch('/api/ai/conversations', { cache: 'no-store' });
      const data = (await response.json()) as {
        authenticated?: boolean;
        conversations?: Conversation[];
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error ?? 'Saved chat history is unavailable.');
      }
      setIsAuthenticated(data.authenticated === true);
      setConversations(data.conversations ?? []);
    } catch (error) {
      setIsAuthenticated(false);
      setNotice(
        error instanceof Error
          ? error.message
          : 'Saved chat history is unavailable.',
      );
      setNoticeIsError(true);
    } finally {
      setIsAccountStateLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshConversations();
    return () => {
      recognitionRef.current?.stop();
      if (recordingTimeoutRef.current) clearTimeout(recordingTimeoutRef.current);
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [refreshConversations]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (distanceFromBottom < 180) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'auto' });
    }
  }, [messages]);

  function showNotice(message: string, isError = false) {
    setNotice(message);
    setNoticeIsError(isError);
  }

  async function loadConversation(id: string) {
    setIsHistoryLoading(true);
    showNotice('');
    try {
      const response = await fetch(`/api/ai/conversations/${id}`, {
        cache: 'no-store',
      });
      const data = (await response.json()) as {
        messages?: Array<{
          id: string;
          role: 'user' | 'assistant';
          content: string;
          attachment_type?: 'image' | 'audio' | null;
        }>;
        error?: string;
      };
      if (!response.ok || !data.messages) {
        throw new Error(data.error ?? 'Chat history could not be loaded.');
      }
      setConversationId(id);
      setMessages(
        data.messages.map((message) => ({
          id: message.id,
          role: message.role,
          content: message.content,
          attachmentType: message.attachment_type,
        })),
      );
      setIsHistoryOpen(false);
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : 'Chat history could not be loaded.',
        true,
      );
    } finally {
      setIsHistoryLoading(false);
    }
  }

  async function clearChat() {
    if (conversationId) {
      if (!window.confirm('Delete this saved conversation and its messages?')) return;
      setIsHistoryLoading(true);
      try {
        const response = await fetch(`/api/ai/conversations/${conversationId}`, {
          method: 'DELETE',
        });
        const data = (await response.json()) as { error?: string };
        if (!response.ok) {
          throw new Error(data.error ?? 'The conversation could not be deleted.');
        }
        setConversations((current) =>
          current.filter((conversation) => conversation.id !== conversationId),
        );
      } catch (error) {
        showNotice(
          error instanceof Error
            ? error.message
            : 'The conversation could not be deleted.',
          true,
        );
        setIsHistoryLoading(false);
        return;
      }
      setIsHistoryLoading(false);
    }

    setConversationId(null);
    setMessages([initialMessage]);
    setInput('');
    setImage(null);
    setInterimTranscript('');
    showNotice('');
  }

  async function handleImageSelection(file?: File) {
    if (!file) return;
    showNotice('');
    try {
      setImage(await compressImage(file));
    } catch (error) {
      showNotice(
        error instanceof Error ? error.message : 'The image could not be read.',
        true,
      );
    }
  }

  async function sendMessage(event?: FormEvent, starter?: string) {
    event?.preventDefault();
    const content = (starter ?? input).trim();
    if ((!content && !image) || isSending || isTranscribing || isHistoryLoading) {
      return;
    }

    const userContent =
      content ||
      'Please identify the component shown, explain what can be confirmed, and note any safety concerns.';
    const sentImage = image;
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userContent,
      attachmentType: sentImage ? 'image' : null,
      imagePreview: sentImage?.preview,
    };
    const assistantId = `assistant-${Date.now()}`;
    const previousMessages = messages.filter(
      (message) => message.id !== 'welcome',
    );
    setMessages([
      ...messages,
      userMessage,
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    setInput('');
    setImage(null);
    setIsSending(true);
    showNotice('');

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operation: 'chat',
          content: userContent,
          conversationId,
          ...(!isAuthenticated && {
            history: previousMessages.map((message) => ({
              role: message.role,
              content:
                message.attachmentType === 'image'
                  ? `${message.content}\n[Image attached; image data is not retained.]`
                  : message.content,
            })),
          }),
          ...(sentImage && {
            image: { mimeType: sentImage.mimeType, data: sentImage.data },
          }),
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? 'CoolBrain could not process the message.');
      }
      if (!response.body) throw new Error('CoolBrain returned an empty response.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let receivedText = '';
      let activeEvent = '';
      const handleFrame = (frame: string) => {
        const parsed = parseServerSentEvents(frame);
        if (!parsed) return;
        activeEvent = parsed.event;
        if (parsed.event === 'meta' && typeof parsed.data.conversationId === 'string') {
          setConversationId(parsed.data.conversationId);
        } else if (parsed.event === 'token' && typeof parsed.data.text === 'string') {
          receivedText += parsed.data.text;
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantId
                ? { ...message, content: receivedText }
                : message,
            ),
          );
        } else if (parsed.event === 'error' && typeof parsed.data.error === 'string') {
          throw new Error(parsed.data.error);
        } else if (parsed.event === 'done') {
          void refreshConversations();
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? '';
        for (const frame of frames) handleFrame(frame);
        if (done) break;
      }
      if (buffer.trim()) handleFrame(buffer);
      if (!receivedText && activeEvent !== 'error') {
        throw new Error('CoolBrain returned an empty response. Please try again.');
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'I couldn’t reach CoolBrain. Check your connection and try again.';
      setMessages((current) =>
        current.map((item) =>
          item.id === assistantId
            ? {
                ...item,
                content: item.content
                  ? `${item.content}\n\n${message}`
                  : message,
              }
            : item,
        ),
      );
      showNotice(message, true);
    } finally {
      setIsSending(false);
    }
  }

  function startBrowserSpeechRecognition() {
    const speechWindow = window as SpeechRecognitionWindow;
    const Recognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) return false;

    const recognition = new Recognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (!result) continue;
        if (result.isFinal) finalText += result[0].transcript;
        else interimText += result[0].transcript;
      }
      setInterimTranscript(interimText);
      if (finalText.trim()) {
        setInput((current) =>
          `${current}${current && !current.endsWith(' ') ? ' ' : ''}${finalText}`.trimStart(),
        );
      }
    };
    recognition.onerror = (event) => {
      setIsListening(false);
      const message =
        event.error === 'not-allowed' || event.error === 'service-not-allowed'
          ? 'Microphone access was denied. Allow microphone access in your browser settings.'
          : 'Speech recognition could not start. Check your microphone and try again.';
      showNotice(message, true);
    };
    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
      showNotice('Listening. Your browser may process speech using its speech service.');
      return true;
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      showNotice('Speech recognition could not start. Please try again.', true);
      return true;
    }
  }

  async function transcribeRecording(blob: Blob) {
    if (blob.size > MAX_AUDIO_BYTES) {
      showNotice('That recording is too large. Record a shorter clip.', true);
      return;
    }
    const mimeType = blob.type.split(';')[0];
    if (
      !['audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/webm'].includes(
        mimeType,
      )
    ) {
      showNotice('This browser recording format is not supported.', true);
      return;
    }

    setIsTranscribing(true);
    showNotice('Transcribing the recording…');
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operation: 'transcribe',
          audio: { mimeType, data: await toBase64(blob) },
          language,
        }),
      });
      const data = (await response.json()) as {
        transcript?: string;
        error?: string;
      };
      if (!response.ok || !data.transcript) {
        throw new Error(data.error ?? 'The recording could not be transcribed.');
      }
      setInput((current) =>
        `${current}${current && !current.endsWith(' ') ? ' ' : ''}${data.transcript}`.trimStart(),
      );
      showNotice('Transcript added to your message. Review it before sending.');
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : 'The recording could not be transcribed.',
        true,
      );
    } finally {
      setIsTranscribing(false);
    }
  }

  async function startAudioRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      showNotice('Audio recording is not supported in this browser.', true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const supportedTypes = [
        'audio/webm;codecs=opus',
        'audio/ogg;codecs=opus',
        'audio/mp4',
      ];
      const mimeType = supportedTypes.find((type) =>
        MediaRecorder.isTypeSupported(type),
      );
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      recordingChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordingChunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordingChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setIsRecording(false);
        void transcribeRecording(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      showNotice('Recording for up to 15 seconds. Tap the microphone to finish.');
      recordingTimeoutRef.current = setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 15_000);
    } catch (error) {
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
      showNotice(
        error instanceof Error &&
          (error.name === 'NotAllowedError' || error.name === 'SecurityError')
          ? 'Microphone access was denied. Allow access in your browser settings and try again.'
          : 'The microphone could not be opened. Check its connection and try again.',
        true,
      );
    }
  }

  function toggleMicrophone() {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    if (isRecording) {
      if (recordingTimeoutRef.current) clearTimeout(recordingTimeoutRef.current);
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }
    if (!startBrowserSpeechRecognition()) void startAudioRecording();
  }

  async function copyMessage(message: Message) {
    try {
      await navigator.clipboard.writeText(message.content);
      setIsCopying(message.id);
      window.setTimeout(() => setIsCopying(null), 1500);
    } catch {
      showNotice('Copying is unavailable. Select the response text to copy it.', true);
    }
  }

  const isBusy =
    isSending ||
    isTranscribing ||
    isHistoryLoading ||
    isAccountStateLoading;

  return (
    <section className="chat-shell" aria-label="CoolBrain AI assistant">
      <div className="chat-main glass-card">
        <div className="chat-header">
          <div className="chat-agent">
            <span className="chat-agent-icon"><BrainCircuit size={22} /></span>
            <div>
              <div className="chat-agent-name">CoolBrain</div>
              <div className="chat-agent-status"><span /> Groq · Electrical & cooling help</div>
            </div>
          </div>
          <div className="chat-header-actions">
            {isAuthenticated && (
              <button
                type="button"
                className="icon-button subtle"
                onClick={() => setIsHistoryOpen((open) => !open)}
                aria-expanded={isHistoryOpen}
                aria-label="Toggle saved conversation history"
                title="Saved chats"
              >
                <BrainCircuit size={18} />
              </button>
            )}
            <button
              type="button"
              className="icon-button subtle"
              onClick={() => void clearChat()}
              disabled={isBusy}
              aria-label="Clear this chat"
              title="Clear this chat"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        {isHistoryOpen && isAuthenticated && (
          <div className="chat-history-panel" aria-label="Saved conversations">
            <div className="chat-history-heading">
              <strong>Saved chats</strong>
              <button
                type="button"
                className="icon-button subtle"
                onClick={() => setIsHistoryOpen(false)}
                aria-label="Close saved chats"
              >
                <X size={16} />
              </button>
            </div>
            {conversations.length === 0 ? (
              <p>No saved conversations yet.</p>
            ) : (
              <ul>
                {conversations.map((conversation) => (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => void loadConversation(conversation.id)}
                      disabled={isBusy}
                      aria-current={conversation.id === conversationId ? 'page' : undefined}
                    >
                      <span>{conversation.title}</span>
                      <time dateTime={conversation.updated_at}>
                        {new Date(conversation.updated_at).toLocaleDateString()}
                      </time>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className="chat-new-conversation"
              onClick={() => {
                setConversationId(null);
                setMessages([initialMessage]);
                setInput('');
                setImage(null);
                setIsHistoryOpen(false);
                showNotice('');
              }}
            >
              Start a new conversation
            </button>
          </div>
        )}

        <div
          className="chat-messages"
          ref={messagesContainerRef}
          aria-live="polite"
          aria-relevant="additions text"
        >
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`chat-message-row ${message.role}`}
            >
              <span className="chat-message-avatar">
                {message.role === 'assistant' ? <Sparkles size={15} /> : <UserRound size={15} />}
              </span>
              <div className="chat-message-content">
                <div className="chat-message-bubble">
                  {message.imagePreview && (
                    <Image
                      className="chat-image-preview"
                      src={message.imagePreview}
                      alt="Image attached to this message"
                      width={600}
                      height={400}
                      unoptimized
                    />
                  )}
                  {message.attachmentType === 'image' && !message.imagePreview && (
                    <div className="chat-attachment-note">Image attached · image data is not saved</div>
                  )}
                  {message.content ? (
                    <div className="chat-markdown">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeSanitize]}
                        components={{
                          a: ({ node: _node, ...props }) => (
                            <a {...props} target="_blank" rel="noopener noreferrer" />
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <span className="chat-stream-cursor" aria-label="CoolBrain is responding" />
                  )}
                </div>
                {message.role === 'assistant' && message.content && message.id !== 'welcome' && (
                  <button
                    type="button"
                    className="chat-copy-button"
                    onClick={() => void copyMessage(message)}
                    aria-label="Copy CoolBrain response"
                  >
                    {isCopying === message.id ? <Check size={13} /> : <Copy size={13} />}
                    {isCopying === message.id ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
            </motion.div>
          ))}
          {(isSending || isTranscribing) && (
            <div className="chat-message-row assistant">
              <span className="chat-message-avatar"><Sparkles size={15} /></span>
              <div className="chat-message-bubble chat-typing">
                <LoaderCircle size={15} />
                {isTranscribing ? 'Transcribing audio…' : 'Thinking through it…'}
              </div>
            </div>
          )}
        </div>

        <div className="chat-composer-wrap">
          {isAuthenticated ? (
            <div className="chat-account-note">
              <CheckCircle2 size={13} /> Saved privately to your verified account
            </div>
          ) : (
            <div className="chat-account-note">
              <Link href="/account?next=%2Fcoolbrain">Sign in</Link> to save conversation history.
              Guest chats stay only in this browser tab.
            </div>
          )}
          {image && (
            <div className="chat-image-pending">
              <Image
                src={image.preview}
                alt="Image prepared for CoolBrain"
                width={120}
                height={90}
                unoptimized
              />
              <span>Compressed image ready</span>
              <button
                type="button"
                className="icon-button subtle"
                onClick={() => setImage(null)}
                aria-label="Remove attached image"
              >
                <X size={15} />
              </button>
            </div>
          )}
          {interimTranscript && (
            <div className="chat-live-transcript" role="status">
              <Mic size={14} /> {interimTranscript}
            </div>
          )}
          {notice && (
            <div
              className={`chat-notice ${noticeIsError ? 'error' : ''}`}
              role={noticeIsError ? 'alert' : 'status'}
            >
              {notice}
            </div>
          )}
          <div className="chat-starters" aria-label="Suggested questions">
            {starters.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => void sendMessage(undefined, starter)}
                disabled={isBusy}
              >
                {starter}
              </button>
            ))}
          </div>
          <form className="chat-composer" onSubmit={(event) => void sendMessage(event)}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about wiring, cooling, components…"
              aria-label="Message CoolBrain"
              maxLength={2000}
              disabled={isBusy}
            />
            <label className="chat-tool-button" title="Attach an image">
              <ImagePlus size={18} />
              <span className="sr-only">Attach a photo</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                aria-label="Attach or take a photo"
                disabled={isBusy}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  void handleImageSelection(file);
                  event.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              className={`chat-tool-button ${isListening || isRecording ? 'active' : ''}`}
              onClick={toggleMicrophone}
              disabled={isBusy}
              aria-label={
                isListening || isRecording
                  ? 'Stop microphone'
                  : 'Start voice input'
              }
              title="Voice input"
            >
              <Mic size={18} />
            </button>
            <select
              className="chat-language-select"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              disabled={isBusy || isListening || isRecording}
              aria-label="Voice input language"
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>{item.label}</option>
              ))}
            </select>
            <button
              type="submit"
              className="chat-send"
              aria-label="Send message"
              disabled={(!input.trim() && !image) || isBusy}
            >
              <ArrowUp size={18} />
            </button>
          </form>
          <div className="chat-disclaimer">
            <CheckCircle2 size={13} />
            Switch off and isolate power first. A qualified technician must handle mains-voltage work.
          </div>
        </div>
      </div>

      <aside className="chat-aside">
        <div className="chat-aside-kicker"><Sparkles size={14} /> Your electrical & cooling co-pilot</div>
        <h2>Clear answers for cooler days.</h2>
        <p>Identify parts, understand symptoms, and find a safe next step for appliances and cooling systems.</p>
        <div className="chat-capabilities">
          <div><strong>01</strong><span>Read component labels and error codes</span></div>
          <div><strong>02</strong><span>Understand electrical parts and appliances</span></div>
          <div><strong>03</strong><span>Troubleshoot safely with clear cautions</span></div>
        </div>
      </aside>
    </section>
  );
}
