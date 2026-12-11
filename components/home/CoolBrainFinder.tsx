'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, BrainCircuit, Check, MapPin, Ruler, Sparkles, Sun, Users, Wand2 } from 'lucide-react';

const questions = [
  { id: 'room', label: 'Room size', icon: Ruler, options: ['Under 120 sq ft', '120–180 sq ft', '180–250 sq ft', '250+ sq ft'] },
  { id: 'sun', label: 'Sun exposure', icon: Sun, options: ['Low', 'Moderate', 'Strong'] },
  { id: 'city', label: 'City', icon: MapPin, options: ['Chennai', 'Mumbai', 'Bengaluru', 'Other'] },
  { id: 'usage', label: 'Daily usage', icon: Users, options: ['Up to 6 hrs', '6–10 hrs', '10+ hrs'] },
] as const;

type Answers = Record<(typeof questions)[number]['id'], string>;

const defaultAnswers: Answers = { room: '', sun: '', city: '', usage: '' };

export function CoolBrainFinder() {
  const [answers, setAnswers] = useState<Answers>(defaultAnswers);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(false);

  const current = questions[step];
  const Icon = current.icon;
  const complete = Object.values(answers).every(Boolean);

  const recommendation = useMemo(() => {
    const largeRoom = answers.room.includes('250+');
    const hotSun = answers.sun === 'Strong';
    const longUse = answers.usage === '10+ hrs';
    return largeRoom || (hotSun && longUse) ? '1.8 Ton Inverter AC' : '1.5 Ton Inverter AC';
  }, [answers]);

  function choose(value: string) {
    const next = { ...answers, [current.id]: value };
    setAnswers(next);
    if (step < questions.length - 1) setStep((value) => value + 1);
    else setResult(true);
  }

  function reset() {
    setAnswers(defaultAnswers);
    setStep(0);
    setResult(false);
  }

  return (
    <div className="finder-panel glass-card">
      <div className="finder-glow" />
      <div className="relative z-10 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="finder-kicker"><BrainCircuit size={15} /> CoolBrain</div>
            <h3 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Let AI find your perfect AC.</h3>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--cool-muted)]">Answer four quick questions. CoolBrain turns room conditions and usage into a recommendation.</p>
          </div>
          <div className="hidden h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-[var(--cool-primary)] sm:flex">
            <Sparkles size={20} />
          </div>
        </div>

        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
          <motion.div className="h-full rounded-full bg-[var(--cool-primary)]" animate={{ width: `${result ? 100 : ((step + 1) / questions.length) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 24 }} />
        </div>

        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div key={current.id} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.2 }} className="mt-7">
              <div className="flex items-center gap-3 text-sm font-bold text-[var(--cool-muted)]">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--cool-primary)]/12 text-[var(--cool-primary)]"><Icon size={17} /></span>
                Question {step + 1} of {questions.length}
              </div>
              <div className="mt-3 text-xl font-black">{current.label}</div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {current.options.map((option) => {
                  const selected = answers[current.id] === option;
                  return (
                    <motion.button key={option} onClick={() => choose(option)} whileHover={{ y: -2 }} whileTap={{ scale: 0.985 }} className={`finder-option ${selected ? 'finder-option-selected' : ''}`}>
                      <span>{option}</span>
                      {selected ? <Check size={17} /> : <ArrowRight size={17} />}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-7">
              <div className="result-card">
                <div className="result-icon"><Wand2 size={20} /></div>
                <div>
                  <div className="text-sm font-bold text-[var(--cool-muted)]">CoolBrain recommendation</div>
                  <div className="mt-1 text-2xl font-black">{recommendation}</div>
                  <p className="mt-2 text-sm leading-6 text-[var(--cool-muted)]">Balanced for your room profile, sunlight exposure, city climate, and daily usage.</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="cool-button cool-button-primary" onClick={reset}>Try another room</button>
                <Link className="cool-button cool-button-secondary" href="/shop">See matching ACs <ArrowRight size={17} /></Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!complete && !result && <div className="mt-4 text-xs font-semibold text-[var(--cool-muted)]">Tip: the more accurate your answers, the better the recommendation.</div>}
      </div>
    </div>
  );
}
