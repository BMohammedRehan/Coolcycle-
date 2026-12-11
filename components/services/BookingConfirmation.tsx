'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';
import {
  calculatePricing,
  formatDate,
  formatINR,
  type BookingState,
} from '@/lib/data/services';

interface BookingConfirmationProps {
  booking: BookingState;
  bookingId: string;
  onTrackTechnician: () => void;
  onBookAnother: () => void;
}

// Confetti Particle generator
const CONFETTI_COLORS = ['#00B4D8', '#00E5FF', '#90E0EF', '#FFD166', '#FF6B6B', '#22C55E'];

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
  size: number;
  delay: number;
}

export function BookingConfirmation({
  booking,
  bookingId,
  onTrackTechnician,
  onBookAnother,
}: BookingConfirmationProps) {
  const [copied, setCopied] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    // Generate celebratory confetti particles
    const pieces: ConfettiPiece[] = Array.from({ length: 36 }).map((_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 450,
      y: -(Math.random() * 220 + 80),
      rotation: Math.random() * 360,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: Math.random() * 8 + 6,
      delay: Math.random() * 0.4,
    }));
    setConfetti(pieces);
  }, []);

  function handleCopy() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(bookingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const pricing = calculatePricing(booking.service?.priceValue || 0);

  return (
    <div className="conf-root">
      {/* Hero with Spring Animation & Confetti */}
      <motion.div
        className="conf-hero"
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        style={{ position: 'relative', overflow: 'hidden' }}
      >
        {/* Animated Confetti Particles */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '40%',
            width: 0,
            height: 0,
            pointerEvents: 'none',
          }}
        >
          {confetti.map((c) => (
            <motion.div
              key={c.id}
              initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
              animate={{
                x: c.x,
                y: c.y,
                scale: 1,
                rotate: c.rotation + 360,
                opacity: 0,
              }}
              transition={{
                duration: 1.6,
                delay: c.delay,
                ease: [0.25, 1, 0.5, 1],
              }}
              style={{
                position: 'absolute',
                width: c.size,
                height: c.size * 0.6,
                backgroundColor: c.color,
                borderRadius: '2px',
              }}
            />
          ))}
        </div>

        {/* Animated Checkmark */}
        <motion.div
          className="conf-check-ring"
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.1 }}
        >
          <CheckCircle2 size={44} strokeWidth={2.5} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Service Confirmed!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          Your AC technician has been reserved and alerted. We’re getting your cooling back on track.
        </motion.p>

        {/* Booking ID Badge */}
        <motion.div
          className="conf-id"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}
        >
          <div>
            <span>Booking Reference</span>
            <strong>{bookingId}</strong>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            title="Copy Booking ID"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid var(--cool-border)',
              background: 'transparent',
              color: copied ? '#22c55e' : 'var(--cool-muted)',
              fontSize: '0.7rem',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </motion.div>
      </motion.div>

      {/* Confirmation Details Card */}
      <div className="conf-layout" style={{ gridTemplateColumns: '1.2fr 0.8fr' }}>
        <div className="conf-details glass-card">
          <h3>Booking Summary</h3>

          <div className="conf-detail-row">
            <div className="conf-detail-icon">
              <Wrench size={16} />
            </div>
            <div>
              <span>Service</span>
              <strong>{booking.service?.title}</strong>
              <span className="conf-detail-sub">{booking.service?.description}</span>
            </div>
          </div>

          <div className="conf-detail-row">
            <div className="conf-detail-icon">
              <User size={16} />
            </div>
            <div>
              <span>Technician</span>
              <strong>{booking.technician?.name}</strong>
              <span className="conf-detail-sub">
                {booking.technician?.specialty} • {booking.technician?.badge}
              </span>
            </div>
          </div>

          <div className="conf-detail-row">
            <div className="conf-detail-icon">
              <CalendarDays size={16} />
            </div>
            <div>
              <span>Date & Arrival Slot</span>
              <strong>
                {booking.date ? formatDate(booking.date) : '—'} ({booking.timeSlot?.label})
              </strong>
            </div>
          </div>

          <div className="conf-detail-row">
            <div className="conf-detail-icon">
              <MapPin size={16} />
            </div>
            <div>
              <span>Destination Address</span>
              <strong>{booking.location.address}</strong>
              {booking.location.landmark && (
                <span className="conf-detail-sub">{booking.location.landmark}</span>
              )}
            </div>
          </div>

          <div className="conf-detail-row">
            <div className="conf-detail-icon">
              <ShieldCheck size={16} />
            </div>
            <div>
              <span>Total Estimated Billing</span>
              <strong style={{ color: 'var(--cool-primary)', fontSize: '1.05rem' }}>
                {formatINR(pricing.total)}
              </strong>
              <span className="conf-detail-sub">
                Payment Mode: {booking.paymentMethod === 'online' ? 'Paid Online' : 'Cash / QR on Delivery'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Panel / Track CTA */}
        <div
          className="glass-card"
          style={{
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '20px',
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--cool-primary)', fontSize: '0.72rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
              <Navigation size={14} /> Live Dispatch
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 900 }}>
              Track Technician
            </h3>
            <p style={{ margin: 0, color: 'var(--cool-muted)', fontSize: '0.8rem', lineHeight: 1.6 }}>
              Follow your specialist’s status in real-time as they pack tools and make their way to your door.
            </p>
          </div>

          <div style={{ display: 'grid', gap: '10px' }}>
            <motion.button
              type="button"
              className="cool-button cool-button-primary"
              onClick={onTrackTechnician}
              whileTap={{ scale: 0.97 }}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Navigation size={16} />
              Track Technician Live
              <ArrowRight size={16} />
            </motion.button>

            <button
              type="button"
              className="cool-button cool-button-secondary"
              onClick={onBookAnother}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Book Another Service
            </button>
          </div>

          <div
            style={{
              padding: '12px',
              borderRadius: '12px',
              background: 'color-mix(in srgb, var(--cool-primary) 6%, transparent)',
              border: '1px solid var(--cool-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.72rem',
              color: 'var(--cool-muted)',
            }}
          >
            <Sparkles size={16} style={{ color: 'var(--cool-primary)', flexShrink: 0 }} />
            <span>Need to add an extra AC unit? Mention it to your specialist upon arrival.</span>
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="conf-actions" style={{ marginTop: '12px' }}>
        <Link href="/shop" className="cool-button cool-button-secondary">
          Browse AC Catalog
        </Link>
        <Link href="/" className="cool-button cool-button-primary">
          Back to Home
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
