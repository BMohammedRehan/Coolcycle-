'use client';

import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, CalendarDays, Clock, User, Wrench, Phone, Star, Trophy, Navigation } from 'lucide-react';

import { BookingProgress } from '@/components/services/BookingProgress';
import { ServiceSelector } from '@/components/services/ServiceSelector';
import { IssueSelector } from '@/components/services/IssueSelector';
import { LocationPicker } from '@/components/services/LocationPicker';
import { DateTimePicker } from '@/components/services/DateTimePicker';
import { TechnicianList } from '@/components/services/TechnicianList';
import { BookingSummary } from '@/components/services/BookingSummary';

import {
  type BookingState,
  type BookingStep,
  type ServiceType,
  type IssueType,
  type TimeSlot,
  type Technician,
  BOOKING_STEPS,
  initialBookingState,
  formatDate,
  generateBookingId,
} from '@/lib/data/services';

const pageVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};

export function ServiceBooking() {
  const [currentStep, setCurrentStep] = useState<BookingStep>('service');
  const [completedSteps, setCompletedSteps] = useState<BookingStep[]>([]);
  const [booking, setBooking] = useState<BookingState>(initialBookingState);
  const [confirmed, setConfirmed] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [direction, setDirection] = useState(1);

  function markComplete(step: BookingStep) {
    setCompletedSteps((prev) => prev.includes(step) ? prev : [...prev, step]);
  }

  function goToStep(step: BookingStep) {
    const fromIdx = BOOKING_STEPS.findIndex(s => s.id === currentStep);
    const toIdx = BOOKING_STEPS.findIndex(s => s.id === step);
    setDirection(toIdx > fromIdx ? 1 : -1);
    setCurrentStep(step);
  }

  function nextStep() {
    const idx = BOOKING_STEPS.findIndex(s => s.id === currentStep);
    if (idx < BOOKING_STEPS.length - 1) {
      markComplete(currentStep);
      setDirection(1);
      setCurrentStep(BOOKING_STEPS[idx + 1].id);
    }
  }

  function prevStep() {
    const idx = BOOKING_STEPS.findIndex(s => s.id === currentStep);
    if (idx > 0) {
      setDirection(-1);
      setCurrentStep(BOOKING_STEPS[idx - 1].id);
    }
  }

  const handleServiceSelect = useCallback((service: ServiceType) => {
    setBooking((b) => ({ ...b, service, issue: null }));
  }, []);

  const handleIssueSelect = useCallback((issue: IssueType) => {
    setBooking((b) => ({ ...b, issue }));
  }, []);

  const handleNoteChange = useCallback((issueNote: string) => {
    setBooking((b) => ({ ...b, issueNote }));
  }, []);

  const handleLocationChange = useCallback((location: BookingState['location']) => {
    setBooking((b) => ({ ...b, location }));
  }, []);

  const handleDateChange = useCallback((date: string) => {
    setBooking((b) => ({ ...b, date, timeSlot: null }));
  }, []);

  const handleSlotChange = useCallback((timeSlot: TimeSlot) => {
    setBooking((b) => ({ ...b, timeSlot }));
  }, []);

  const handleTechSelect = useCallback((technician: Technician) => {
    setBooking((b) => ({ ...b, technician }));
  }, []);

  const handlePaymentChange = useCallback((paymentMethod: 'online' | 'cash') => {
    setBooking((b) => ({ ...b, paymentMethod }));
  }, []);

  function handleConfirm() {
    const id = generateBookingId();
    setBookingId(id);
    setConfirmed(true);
  }

  function canProceed() {
    switch (currentStep) {
      case 'service': return !!booking.service;
      case 'issue': return !!booking.issue;
      case 'location': return !!booking.location.address;
      case 'schedule': return !!booking.date && !!booking.timeSlot;
      case 'technician': return !!booking.technician;
      case 'confirm': return false;
      default: return false;
    }
  }

  if (confirmed) {
    return <BookingConfirmed booking={booking} bookingId={bookingId} />;
  }

  return (
    <div className="sb-root">
      <div className="sb-progress-bar">
        <BookingProgress
          current={currentStep}
          completedSteps={completedSteps}
          onStepClick={goToStep}
        />
      </div>

      <div className="sb-content">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d > 0 ? 50 : -50 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d > 0 ? -50 : 50 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className="sb-step-pane"
          >
            {currentStep === 'service' && (
              <ServiceSelector selected={booking.service} onSelect={handleServiceSelect} />
            )}
            {currentStep === 'issue' && (
              <IssueSelector
                service={booking.service}
                selected={booking.issue}
                note={booking.issueNote}
                onSelect={handleIssueSelect}
                onNoteChange={handleNoteChange}
              />
            )}
            {currentStep === 'location' && (
              <LocationPicker location={booking.location} onChange={handleLocationChange} />
            )}
            {currentStep === 'schedule' && (
              <DateTimePicker
                selectedDate={booking.date}
                selectedSlot={booking.timeSlot}
                onDateChange={handleDateChange}
                onSlotChange={handleSlotChange}
              />
            )}
            {currentStep === 'technician' && (
              <TechnicianList selected={booking.technician} onSelect={handleTechSelect} />
            )}
            {currentStep === 'confirm' && (
              <BookingSummary
                booking={booking}
                onPaymentChange={handlePaymentChange}
                onConfirm={handleConfirm}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {currentStep !== 'confirm' && (
        <div className="sb-footer">
          <button
            type="button"
            className="sb-back-btn"
            onClick={prevStep}
            disabled={currentStep === 'service'}
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="sb-step-counter">
            Step {BOOKING_STEPS.findIndex(s => s.id === currentStep) + 1} of {BOOKING_STEPS.length}
          </div>

          <motion.button
            type="button"
            className={`sb-next-btn cool-button cool-button-primary ${!canProceed() ? 'sb-next-disabled' : ''}`}
            onClick={nextStep}
            disabled={!canProceed()}
            whileTap={canProceed() ? { scale: 0.96 } : {}}
          >
            {currentStep === 'technician' ? 'Review Booking' : 'Continue'}
            <ArrowRight size={16} />
          </motion.button>
        </div>
      )}
    </div>
  );
}

// ─── Confirmation Screen ───────────────────────────────────────────────────────

function BookingConfirmed({ booking, bookingId }: { booking: BookingState; bookingId: string }) {
  const [trackingStep, setTrackingStep] = useState(0);

  const trackSteps = [
    { label: 'Booking confirmed', done: true, icon: <CheckCircle2 size={18} /> },
    { label: 'Technician assigned', done: trackingStep >= 1, icon: <User size={18} /> },
    { label: 'En route to you', done: trackingStep >= 2, icon: <Navigation size={18} /> },
    { label: 'Service in progress', done: trackingStep >= 3, icon: <Wrench size={18} /> },
    { label: 'Completed', done: trackingStep >= 4, icon: <Star size={18} /> },
  ];

  function simulateProgress() {
    if (trackingStep < 4) setTrackingStep(t => t + 1);
  }

  return (
    <div className="conf-root">
      <motion.div
        className="conf-hero"
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        <div className="conf-check-ring">
          <CheckCircle2 size={40} />
        </div>
        <h1>Booking Confirmed!</h1>
        <p>Your technician will be with you at the scheduled time.</p>
        <div className="conf-id">
          <span>Booking ID</span>
          <strong>{bookingId}</strong>
        </div>
      </motion.div>

      <div className="conf-layout">
        <div className="conf-details glass-card">
          <h3>Service Details</h3>

          <div className="conf-detail-row">
            <div className="conf-detail-icon"><Wrench size={15} /></div>
            <div>
              <span>Service</span>
              <strong>{booking.service?.title}</strong>
            </div>
          </div>
          <div className="conf-detail-row">
            <div className="conf-detail-icon"><MapPin size={15} /></div>
            <div>
              <span>Location</span>
              <strong>{booking.location.address}</strong>
            </div>
          </div>
          <div className="conf-detail-row">
            <div className="conf-detail-icon"><CalendarDays size={15} /></div>
            <div>
              <span>Date</span>
              <strong>{booking.date ? formatDate(booking.date) : '—'}</strong>
            </div>
          </div>
          <div className="conf-detail-row">
            <div className="conf-detail-icon"><Clock size={15} /></div>
            <div>
              <span>Time</span>
              <strong>{booking.timeSlot?.label}</strong>
            </div>
          </div>
          <div className="conf-detail-row">
            <div className="conf-detail-icon"><User size={15} /></div>
            <div>
              <span>Technician</span>
              <strong>{booking.technician?.name}</strong>
              <span className="conf-detail-sub">{booking.technician?.specialty}</span>
            </div>
          </div>
          <div className="conf-detail-row">
            <div className="conf-detail-icon">
              {booking.paymentMethod === 'online' ? <Star size={15} /> : <Trophy size={15} />}
            </div>
            <div>
              <span>Payment</span>
              <strong>{booking.paymentMethod === 'online' ? 'Pay Online' : 'Pay After Service'}</strong>
            </div>
          </div>
        </div>

        <div className="conf-tracking glass-card">
          <h3>Live Tracking</h3>
          <p className="conf-tracking-note">Track your technician in real-time (GPS integration coming soon)</p>

          <div className="conf-track-steps">
            {trackSteps.map((step, i) => (
              <div key={i} className={`conf-track-step ${step.done ? 'conf-track-done' : ''}`}>
                <div className="conf-track-dot">
                  {step.icon}
                </div>
                {i < trackSteps.length - 1 && <div className="conf-track-line" />}
                <span>{step.label}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="cool-button cool-button-secondary conf-simulate-btn"
            onClick={simulateProgress}
            disabled={trackingStep >= 4}
          >
            {trackingStep >= 4 ? 'Service Complete!' : 'Simulate Progress'}
          </button>

          <div className="conf-tech-mini glass-card">
            <div className="tech-avatar" style={{ fontSize: '14px', width: '44px', height: '44px' }}>
              {booking.technician?.avatar}
            </div>
            <div>
              <strong>{booking.technician?.name}</strong>
              <span>{booking.technician?.estimatedArrival} away</span>
            </div>
            <div className="conf-tech-rating">
              <Star size={13} fill="currentColor" />
              {booking.technician?.rating}
            </div>
            <button type="button" className="conf-call-btn">
              <Phone size={15} />
              Call
            </button>
          </div>
        </div>
      </div>

      <div className="conf-actions">
        <Link href="/services" className="cool-button cool-button-secondary">
          Book Another Service
        </Link>
        <Link href="/" className="cool-button cool-button-primary">
          Back to Home
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
