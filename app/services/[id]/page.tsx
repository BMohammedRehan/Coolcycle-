'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RotateCcw,
  ShieldCheck,
  Star,
  User,
  Wrench,
  Zap,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/data/products';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const MILESTONES = [
  { id: 'confirmed', label: 'Booking Confirmed', desc: 'Request logged and assigned to queue' },
  { id: 'assigned', label: 'Technician Assigned', desc: 'Specialist confirmed toolkit and route' },
  { id: 'en_route', label: 'Technician En Route', desc: 'Navigating to customer doorstep' },
  { id: 'in_progress', label: 'Service in Progress', desc: 'Jet wash, refrigerant and safety checks' },
  { id: 'completed', label: 'Service Completed', desc: 'Tested, signed off, warranty activated' },
];

export default function ServiceTrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { getServiceBookingById, advanceBookingStatus, addNotification } = useApp();
  const booking = getServiceBookingById(id);

  if (!booking) {
    notFound();
  }

  const currentStep = booking.trackingStepIndex;

  return (
    <main className="landing-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-16">
        <Link
          href="/services/history"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--cool-muted)] hover:text-[var(--cool-text)] mb-6"
        >
          <ArrowLeft size={14} /> Back to Service History
        </Link>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="eyebrow flex items-center gap-1.5">
              <Zap size={15} /> Live Technician Dispatch &amp; Tracking
            </div>
            <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-[var(--cool-text)]">
              {booking.serviceTitle}
            </h1>
            <div className="mt-1 text-xs text-[var(--cool-muted)]">
              Booking #{booking.bookingNumber} · Scheduled for {booking.date} ({booking.timeSlot})
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => advanceBookingStatus(booking.id)}
              className="cool-button cool-button-primary text-xs py-2.5 px-4 flex items-center gap-1.5"
            >
              Simulate Next Status Step
            </button>
            <Link
              href="/services"
              className="cool-button cool-button-secondary text-xs py-2.5 px-4"
            >
              Book Another Service
            </Link>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Live Radar / Map & Milestones */}
          <div className="lg:col-span-7 space-y-6">
            {/* Live Map Canvas Simulation */}
            <div className="glass-card p-6 relative overflow-hidden">
              <div className="h-64 sm:h-72 rounded-2xl bg-gradient-to-br from-slate-900 via-sky-950 to-slate-950 relative overflow-hidden flex flex-col items-center justify-center border border-white/10">
                {/* Radar grid lines */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,180,216,0.15)_0,transparent_70%)]" />
                <div className="absolute w-48 h-48 rounded-full border border-sky-500/20 animate-ping opacity-30" />
                <div className="absolute w-72 h-72 rounded-full border border-sky-500/10" />

                {/* Technician Pin */}
                <div className="relative z-10 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--cool-primary)] text-[#042A3A] mx-auto flex items-center justify-center shadow-lg shadow-[var(--cool-primary)]/40 font-black animate-bounce">
                    <Navigation size={26} />
                  </div>
                  <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-xs font-black text-white">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {booking.technician.name} is on the way (ETA 14 mins)
                  </div>
                </div>

                <div className="absolute bottom-3 left-4 text-[10px] font-bold text-sky-300/60 uppercase tracking-widest">
                  GPS Radar: Indiranagar 100ft Rd ➔ Palm Heights
                </div>
              </div>

              {/* Status Timeline */}
              <div className="mt-8">
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)] mb-5">
                  Live Service Milestones
                </h3>

                <div className="space-y-6">
                  {MILESTONES.map((m, idx) => {
                    const isDone = idx <= currentStep;
                    const isCurrent = idx === currentStep;

                    return (
                      <div key={m.id} className="flex items-start gap-4">
                        <div
                          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                            isDone
                              ? 'border-[var(--cool-primary)] bg-[var(--cool-primary)] text-[#042A3A]'
                              : 'border-[var(--cool-border)] bg-[var(--cool-surface)] text-[var(--cool-muted)]'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <span className="text-[10px] font-black">{idx + 1}</span>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-black ${isDone ? 'text-[var(--cool-text)]' : 'text-[var(--cool-muted)]'}`}>
                              {m.label}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--cool-primary)]/20 text-[var(--cool-primary)] font-black animate-pulse">
                                CURRENT STEP
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--cool-muted)] mt-0.5">
                            {m.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Technician Card & Address */}
          <div className="lg:col-span-5 space-y-6">
            {/* Technician Profile Card */}
            <div className="glass-card p-6 sm:p-7 space-y-4">
              <div className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)]">
                Assigned Specialist
              </div>

              <div className="flex items-center gap-4 pt-1">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[var(--cool-primary)] to-[var(--cool-secondary)] text-[#042A3A] font-black text-lg flex items-center justify-center flex-shrink-0 shadow-md">
                  {booking.technician.avatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-base text-[var(--cool-text)]">
                      {booking.technician.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[var(--cool-accent)]/20 text-[var(--cool-accent)] text-[10px] font-black uppercase">
                      {booking.technician.badge}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--cool-muted)] mt-0.5">
                    {booking.technician.specialty}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-[var(--cool-accent)] font-bold mt-1">
                    <Star size={13} fill="currentColor" />
                    <span>{booking.technician.rating} (Certified Master)</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--cool-border)] flex gap-3">
                <a
                  href={`tel:${booking.technician.phone}`}
                  className="cool-button cool-button-primary flex-1 py-2.5 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <Phone size={14} /> Call Technician
                </a>
                <button
                  type="button"
                  onClick={() => addNotification({ title: 'Live Chat', message: `Connecting you to live chat with ${booking.technician.name}...`, type: 'system', link: '/coolbrain' })}
                  className="cool-button cool-button-secondary py-2.5 px-3.5 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <MessageCircle size={14} /> Chat
                </button>
              </div>
            </div>

            {/* Service Address & Issue */}
            <div className="glass-card p-6 sm:p-7 space-y-4">
              <div className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)]">
                Service Details
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin size={15} className="text-[var(--cool-primary)] flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[var(--cool-text)]">Address</span>
                    <p className="text-[var(--cool-muted)] leading-relaxed">{booking.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar size={15} className="text-[var(--cool-primary)] flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[var(--cool-text)]">Scheduled Slot</span>
                    <p className="text-[var(--cool-muted)]">{booking.date} · {booking.timeSlot}</p>
                  </div>
                </div>

                {booking.issueLabel && (
                  <div className="flex items-start gap-2.5">
                    <Wrench size={15} className="text-[var(--cool-primary)] flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[var(--cool-text)]">Reported Issue</span>
                      <p className="text-[var(--cool-muted)]">{booking.issueLabel}</p>
                      {booking.issueNote && (
                        <p className="text-[var(--cool-muted)] italic mt-0.5">&quot;{booking.issueNote}&quot;</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--cool-border)] flex items-center justify-between text-sm">
                <span className="font-bold text-[var(--cool-muted)]">Price Quoted</span>
                <span className="font-black text-base text-[var(--cool-primary)]">
                  {formatINR(booking.servicePrice)}
                </span>
              </div>
            </div>

            {/* Safety Guarantee */}
            <div className="p-4 rounded-2xl bg-[var(--cool-primary)]/10 border border-[var(--cool-primary)]/20 text-xs text-[var(--cool-muted)] space-y-1.5">
              <div className="font-black text-sm text-[var(--cool-text)] flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-[var(--cool-primary)]" />
                100% Background-Verified
              </div>
              <p>
                All CoolCycle specialists carry digital ID cards, follow electrical safety protocols, and use calibrated HVAC gauges.
              </p>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </main>
  );
}
