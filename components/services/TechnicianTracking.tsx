'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  ShieldCheck,
  Star,
  User,
  Wrench,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import {
  TRACKING_MILESTONES,
  formatDate,
  type BookingState,
} from '@/lib/data/services';

interface TechnicianTrackingProps {
  booking: BookingState;
  bookingId: string;
  onBackToBooking: () => void;
  onCancelBooking: () => void;
}

export function TechnicianTracking({
  booking,
  bookingId,
  onBackToBooking,
  onCancelBooking,
}: TechnicianTrackingProps) {
  const [currentMilestone, setCurrentMilestone] = useState(2); // Start at "En route"
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<
    { sender: 'tech' | 'user'; text: string; time: string }[]
  >([
    {
      sender: 'tech',
      text: `Hello! I'm ${booking.technician?.name || 'your technician'}. I've picked up your service kit and am en route to ${booking.location.address.split(',')[0]}. See you shortly!`,
      time: 'Just now',
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');

  function handleAdvance() {
    if (currentMilestone < TRACKING_MILESTONES.length - 1) {
      setCurrentMilestone((m) => m + 1);
    }
  }

  function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userText = inputMsg.trim();
    setChatMessages((prev) => [
      ...prev,
      { sender: 'user', text: userText, time: 'Just now' },
    ]);
    setInputMsg('');

    // Simulate technician quick reply
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'tech',
          text: 'Got it! I am navigating the traffic and will ring the bell as soon as I arrive.',
          time: 'Just now',
        },
      ]);
    }, 1200);
  }

  const activeMilestoneObj = TRACKING_MILESTONES[currentMilestone];

  return (
    <div className="conf-root">
      {/* Top Header with Back action & Live status indicator */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 0',
          borderBottom: '1px solid var(--cool-border)',
        }}
      >
        <button
          type="button"
          onClick={onBackToBooking}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'transparent',
            border: 'none',
            color: 'var(--cool-muted)',
            fontSize: '0.8rem',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={16} /> Back to Overview
        </button>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: currentMilestone === 4 ? '#22c55e' : '#00E5FF',
              boxShadow: '0 0 10px #00E5FF',
            }}
          />
          <span style={{ fontSize: '0.78rem', fontWeight: 900 }}>
            {activeMilestoneObj.label}
          </span>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '999px',
              background: 'color-mix(in srgb, var(--cool-surface-strong) 90%, transparent)',
              border: '1px solid var(--cool-border)',
              fontSize: '0.68rem',
              fontWeight: 800,
              color: 'var(--cool-primary)',
            }}
          >
            {bookingId}
          </span>
        </div>
      </div>

      <div className="conf-layout" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {/* Left Column: Live Radar Map & Progress Milestones */}
        <div className="conf-tracking glass-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>Live Dispatch Radar</h3>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                color: 'var(--cool-primary)',
                fontSize: '0.7rem',
                fontWeight: 800,
              }}
            >
              <Navigation size={13} /> Active GPS Simulation
            </span>
          </div>

          {/* Simulated Animated GPS Map */}
          <div
            className="loc-map-placeholder"
            style={{
              minHeight: '220px',
              borderRadius: '18px',
              position: 'relative',
              overflow: 'hidden',
              marginBottom: '20px',
            }}
          >
            <div className="loc-map-inner" style={{ minHeight: '220px' }}>
              <motion.div
                className="loc-map-pin"
                animate={{
                  y: [0, -6, 0],
                  scale: [1, 1.05, 1],
                }}
                transition={{ repeat: Infinity, duration: 2.2 }}
              >
                <Navigation size={32} style={{ color: 'var(--cool-primary)' }} />
              </motion.div>
              <div className="loc-map-rings">
                <div className="loc-ring loc-ring-1" />
                <div className="loc-ring loc-ring-2" />
                <div className="loc-ring loc-ring-3" />
              </div>
              <div className="loc-map-label" style={{ maxWidth: '300px' }}>
                <strong>{booking.technician?.name} is {booking.technician?.estimatedArrival} away</strong>
                <div style={{ fontSize: '0.7rem', color: 'var(--cool-muted)', marginTop: '2px' }}>
                  Destination: {booking.location.address.split(',')[0]}
                </div>
              </div>
            </div>

            <div className="loc-map-overlay-badge" style={{ bottom: '12px', left: '12px' }}>
              <Zap size={12} /> Speed: 28 km/h • On Schedule
            </div>
          </div>

          {/* Stepped Milestones */}
          <div className="conf-track-steps">
            {TRACKING_MILESTONES.map((m, idx) => {
              const isDone = idx <= currentMilestone;
              const isCurrent = idx === currentMilestone;

              return (
                <div
                  key={m.id}
                  className={`conf-track-step ${isDone ? 'conf-track-done' : ''}`}
                >
                  <div
                    className="conf-track-dot"
                    style={
                      isCurrent
                        ? {
                            boxShadow: '0 0 0 5px color-mix(in srgb, var(--cool-primary) 22%, transparent)',
                            borderColor: 'var(--cool-primary)',
                          }
                        : {}
                    }
                  >
                    {isDone ? (
                      <CheckCircle2 size={18} strokeWidth={2.5} />
                    ) : (
                      <span style={{ fontSize: '0.72rem', fontWeight: 900 }}>{idx + 1}</span>
                    )}
                  </div>
                  {idx < TRACKING_MILESTONES.length - 1 && (
                    <div className="conf-track-line" />
                  )}
                  <div>
                    <span style={{ display: 'block' }}>{m.label}</span>
                    <small style={{ fontSize: '0.66rem', color: 'var(--cool-muted)' }}>
                      {m.description}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Advance Simulation Button */}
          <button
            type="button"
            className="cool-button cool-button-secondary conf-simulate-btn"
            onClick={handleAdvance}
            disabled={currentMilestone >= TRACKING_MILESTONES.length - 1}
          >
            {currentMilestone >= TRACKING_MILESTONES.length - 1
              ? '✓ Service Successfully Completed'
              : 'Simulate Next Stage →'}
          </button>
        </div>

        {/* Right Column: Technician Card, Direct Contact & Chat */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Technician Contact Box */}
          <div className="conf-details glass-card">
            <h3>Assigned Specialist</h3>

            <div className="conf-tech-mini glass-card" style={{ marginBottom: '16px' }}>
              <div
                className="tech-avatar"
                style={{ fontSize: '14px', width: '48px', height: '48px' }}
              >
                {booking.technician?.avatar}
              </div>
              <div>
                <strong>{booking.technician?.name}</strong>
                <span>{booking.technician?.specialty}</span>
                <div className="conf-tech-rating" style={{ marginTop: '2px' }}>
                  <Star size={12} fill="currentColor" />
                  {booking.technician?.rating} ({booking.technician?.jobs} completed jobs)
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <a
                  href={`tel:${booking.technician?.phone || '+919845012345'}`}
                  className="conf-call-btn"
                  title="Call Technician"
                >
                  <Phone size={14} /> Call
                </a>
                <button
                  type="button"
                  className="conf-call-btn"
                  onClick={() => setChatOpen((v) => !v)}
                  title="Direct Message"
                  style={chatOpen ? { background: 'var(--cool-primary)', color: '#042A3A' } : {}}
                >
                  <MessageSquare size={14} /> Chat
                </button>
              </div>
            </div>

            {/* In-View Quick Chat Modal/Drawer */}
            {chatOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                style={{
                  padding: '12px',
                  borderRadius: '14px',
                  border: '1px solid var(--cool-border)',
                  background: 'color-mix(in srgb, var(--cool-surface) 90%, transparent)',
                  marginBottom: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 850, color: 'var(--cool-muted)' }}>
                    Direct Chat with {booking.technician?.name?.split(' ')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChatOpen(false)}
                    style={{ background: 'none', border: 'none', color: 'var(--cool-muted)', fontSize: '0.7rem', cursor: 'pointer' }}
                  >
                    Close
                  </button>
                </div>

                <div style={{ display: 'grid', gap: '8px', maxHeight: '150px', overflowY: 'auto', paddingRight: '4px', marginBottom: '8px' }}>
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      style={{
                        alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '85%',
                        padding: '8px 12px',
                        borderRadius: '12px',
                        fontSize: '0.74rem',
                        background:
                          msg.sender === 'user'
                            ? 'var(--cool-primary)'
                            : 'color-mix(in srgb, var(--cool-surface-strong) 90%, transparent)',
                        color: msg.sender === 'user' ? '#042A3A' : 'var(--cool-text)',
                        border: msg.sender === 'user' ? 'none' : '1px solid var(--cool-border)',
                      }}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    placeholder="Type instructions or landmark..."
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: '10px',
                      border: '1px solid var(--cool-border)',
                      background: 'var(--cool-background)',
                      color: 'var(--cool-text)',
                      fontSize: '0.74rem',
                    }}
                  />
                  <button
                    type="submit"
                    className="cool-button cool-button-primary"
                    style={{ minHeight: '32px', padding: '0 12px', fontSize: '0.74rem' }}
                  >
                    Send
                  </button>
                </form>
              </motion.div>
            )}

            {/* Quick Service Checklist */}
            <div style={{ display: 'grid', gap: '10px' }}>
              <div className="conf-detail-row">
                <div className="conf-detail-icon">
                  <Wrench size={14} />
                </div>
                <div>
                  <span>Job Category</span>
                  <strong>{booking.service?.title}</strong>
                </div>
              </div>

              <div className="conf-detail-row">
                <div className="conf-detail-icon">
                  <Clock size={14} />
                </div>
                <div>
                  <span>Scheduled Time</span>
                  <strong>{booking.timeSlot?.label}</strong>
                </div>
              </div>

              <div className="conf-detail-row">
                <div className="conf-detail-icon">
                  <MapPin size={14} />
                </div>
                <div>
                  <span>Destination</span>
                  <strong>{booking.location.address}</strong>
                </div>
              </div>
            </div>

            {/* Cancel booking option */}
            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--cool-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={onCancelBooking}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#ef4444',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <AlertTriangle size={13} /> Cancel Service Request
              </button>

              <span style={{ fontSize: '0.68rem', color: 'var(--cool-muted)' }}>
                Zero cancellation fees prior to arrival
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
