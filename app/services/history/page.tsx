'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  MapPin,
  Plus,
  ShieldCheck,
  User,
  Wrench,
  Zap,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/data/products';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function ServiceHistoryPage() {
  const { serviceBookings } = useApp();

  return (
    <main className="landing-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="eyebrow flex items-center gap-1.5">
              <History size={15} /> Customer Service Trail
            </div>
            <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-[var(--cool-text)]">
              Your AC Service History
            </h1>
          </div>
          <Link
            href="/services"
            className="cool-button cool-button-primary text-xs py-2.5 px-4 w-fit flex items-center gap-1.5"
          >
            <Plus size={15} /> Book New Service
          </Link>
        </div>

        {serviceBookings.length > 0 ? (
          <div className="space-y-5">
            {serviceBookings.map((booking) => {
              const statusBadge = {
                en_route: 'bg-cyan-500/15 text-cyan-500 border-cyan-500/30',
                in_progress: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
                confirmed: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
                assigned: 'bg-indigo-500/15 text-indigo-500 border-indigo-500/30',
                completed: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
                cancelled: 'bg-red-500/15 text-red-500 border-red-500/30',
              }[booking.status] || 'bg-slate-500/15 text-slate-400';

              return (
                <div
                  key={booking.id}
                  className="glass-card p-6 sm:p-7 transition-all hover:border-[var(--cool-primary)]/40"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--cool-border)]">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-[var(--cool-primary)]/15 text-[var(--cool-primary)] flex items-center justify-center font-black">
                        <Wrench size={22} />
                      </div>
                      <div>
                        <div className="font-black text-base text-[var(--cool-text)]">
                          {booking.serviceTitle}
                        </div>
                        <div className="text-xs text-[var(--cool-muted)] flex items-center gap-2 mt-0.5">
                          <span>Booking #{booking.bookingNumber}</span>
                          <span>•</span>
                          <span>Created {booking.createdAt}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${statusBadge}`}>
                        {booking.status.replace('_', ' ')}
                      </span>
                      <Link
                        href={`/services/${booking.id}`}
                        className="cool-button cool-button-secondary text-xs py-2 px-3.5 flex items-center gap-1.5"
                      >
                        <Zap size={14} className="text-[var(--cool-primary)]" />
                        Live Status
                      </Link>
                    </div>
                  </div>

                  {/* Details row */}
                  <div className="py-4 grid gap-4 sm:grid-cols-3 text-xs">
                    <div>
                      <div className="font-bold text-[var(--cool-muted)] uppercase tracking-wider text-[10px]">
                        Appointment Slot
                      </div>
                      <div className="mt-1 font-bold text-[var(--cool-text)]">
                        {booking.date} · {booking.timeSlot}
                      </div>
                    </div>

                    <div>
                      <div className="font-bold text-[var(--cool-muted)] uppercase tracking-wider text-[10px]">
                        Assigned Specialist
                      </div>
                      <div className="mt-1 font-bold text-[var(--cool-text)] flex items-center gap-1.5">
                        <User size={13} className="text-[var(--cool-primary)]" />
                        {booking.technician.name} ({booking.technician.badge})
                      </div>
                    </div>

                    <div>
                      <div className="font-bold text-[var(--cool-muted)] uppercase tracking-wider text-[10px]">
                        Price Quoted
                      </div>
                      <div className="mt-1 font-black text-sm text-[var(--cool-primary)]">
                        {formatINR(booking.servicePrice)}
                      </div>
                    </div>
                  </div>

                  {/* Location & Reported issue */}
                  <div className="pt-4 border-t border-[var(--cool-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--cool-muted)]">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-[var(--cool-primary)] flex-shrink-0" />
                      <span className="truncate max-w-md">{booking.address}</span>
                    </div>

                    <Link
                      href="/services"
                      className="text-[var(--cool-primary)] font-black hover:underline flex items-center gap-1"
                    >
                      Book Again <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-card p-12 text-center max-w-md mx-auto my-12">
            <div className="w-16 h-16 rounded-3xl bg-[var(--cool-primary)]/10 text-[var(--cool-primary)] mx-auto flex items-center justify-center mb-4">
              <Wrench size={28} />
            </div>
            <h2 className="text-2xl font-black text-[var(--cool-text)]">No services booked yet</h2>
            <p className="mt-2 text-sm text-[var(--cool-muted)]">
              Book certified AC installation, jet cleaning, or refrigerant recharge in 60 seconds.
            </p>
            <Link
              href="/services"
              className="cool-button cool-button-primary mt-6 inline-flex items-center gap-2"
            >
              Book Service Now <ArrowRight size={16} />
            </Link>
          </div>
        )}

        <Footer />
      </div>
    </main>
  );
}
