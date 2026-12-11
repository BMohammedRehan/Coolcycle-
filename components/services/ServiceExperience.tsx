'use client';

import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';

import { BookingProgress } from './BookingProgress';
import { ServiceSelector } from './ServiceSelector';
import { IssueSelector } from './IssueSelector';
import { LocationPicker } from './LocationPicker';
import { DateTimePicker } from './DateTimePicker';
import { TechnicianList } from './TechnicianList';
import { BookingSummary } from './BookingSummary';
import { BookingConfirmation } from './BookingConfirmation';
import { TechnicianTracking } from './TechnicianTracking';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

import {
  BOOKING_STEPS,
  type PaymentMethodType,
} from '@/lib/data/services';
import { useServiceBookingState } from '@/features/services/service.state';
import { useApp } from '@/lib/context/AppContext';

export function ServiceExperience() {
  const {
    currentStep,
    completedSteps,
    booking,
    bookingId,
    direction,
    isStepValid,
    setBookingId,
    goToStep,
    nextStep,
    prevStep,
    setService,
    setIssue,
    setIssueNote,
    setLocation,
    setDate,
    setTimeSlot,
    setTechnician,
    setPaymentMethod,
    setStatus,
    resetBooking,
    markStepComplete,
  } = useServiceBookingState();

  const { addServiceBooking, updateBookingStatus } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle final booking submission
  const handleConfirm = useCallback(async () => {
    if (!booking.service || !booking.issue || !booking.date || !booking.timeSlot || !booking.technician || !booking.paymentMethod) {
      return;
    }

    setIsSubmitting(true);
    try {
      const persisted = addServiceBooking(booking);
      setBookingId(persisted.bookingNumber);
      setStatus('confirmed');
    } catch (err) {
      console.error('Failed to create booking', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [booking, addServiceBooking, setBookingId, setStatus]);

  // Transition to live technician tracking
  const handleTrackTechnician = useCallback(() => {
    if (bookingId) {
      updateBookingStatus(bookingId, 'assigned');
    }
    setStatus('tracking');
  }, [bookingId, setStatus, updateBookingStatus]);

  const handleCancel = useCallback(() => {
    if (bookingId) {
      updateBookingStatus(bookingId, 'cancelled');
    }
    setStatus('cancelled');
  }, [bookingId, setStatus, updateBookingStatus]);

  const currentStepIndex = BOOKING_STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="svc-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" style={{ opacity: 0.18 }} />
      <div className="cool-orb cool-orb-b" style={{ opacity: 0.14 }} />

      {/* Primary Navigation */}
      <Navbar />

      <div className="svc-page-shell">
        {/* Hero Section */}
        {booking.status === 'draft' && (
          <div className="svc-page-hero">
            <div className="eyebrow">Verified HVAC Specialists • Rapid Dispatch</div>
            <h1>Book your AC service</h1>
            <p>
              From diagnosis to technician dispatch in under 60 seconds. Verified specialists, upfront pricing, and real-time tracking.
            </p>
          </div>
        )}

        {/* View 1: Active Draft Booking Flow */}
        {booking.status === 'draft' && (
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
                    enter: (d: number) => ({ opacity: 0, x: d > 0 ? 45 : -45 }),
                    center: { opacity: 1, x: 0 },
                    exit: (d: number) => ({ opacity: 0, x: d > 0 ? -45 : 45 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="sb-step-pane"
                >
                  {currentStep === 'service' && (
                    <ServiceSelector
                      selected={booking.service}
                      onSelect={(svc) => {
                        setService(svc);
                        markStepComplete('service');
                      }}
                    />
                  )}

                  {currentStep === 'issue' && (
                    <IssueSelector
                      service={booking.service}
                      selected={booking.issue}
                      note={booking.issueNote}
                      onSelect={(issue) => {
                        setIssue(issue);
                        markStepComplete('issue');
                      }}
                      onNoteChange={setIssueNote}
                    />
                  )}

                  {currentStep === 'location' && (
                    <LocationPicker
                      location={booking.location}
                      onChange={(loc) => {
                        setLocation(loc);
                        if (loc.address.trim()) {
                          markStepComplete('location');
                        }
                      }}
                    />
                  )}

                  {currentStep === 'schedule' && (
                    <DateTimePicker
                      selectedDate={booking.date}
                      selectedSlot={booking.timeSlot}
                      onDateChange={setDate}
                      onSlotChange={setTimeSlot}
                    />
                  )}

                  {currentStep === 'technician' && (
                    <TechnicianList
                      selected={booking.technician}
                      onSelect={(tech) => {
                        setTechnician(tech);
                        markStepComplete('technician');
                      }}
                    />
                  )}

                  {currentStep === 'confirm' && (
                    <BookingSummary
                      booking={booking}
                      onPaymentChange={(method: PaymentMethodType) =>
                        setPaymentMethod(method)
                      }
                      onConfirm={handleConfirm}
                      isSubmitting={isSubmitting}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Step Navigation Controls */}
            {currentStep !== 'confirm' && (
              <div className="sb-footer">
                <button
                  type="button"
                  className="sb-back-btn"
                  onClick={prevStep}
                  disabled={currentStepIndex === 0}
                >
                  <ArrowLeft size={16} />
                  Back
                </button>

                <div className="sb-step-counter">
                  Step {currentStepIndex + 1} of {BOOKING_STEPS.length}
                </div>

                <motion.button
                  type="button"
                  className={`sb-next-btn cool-button cool-button-primary ${
                    !isStepValid ? 'sb-next-disabled' : ''
                  }`}
                  onClick={nextStep}
                  disabled={!isStepValid}
                  whileTap={isStepValid ? { scale: 0.96 } : {}}
                >
                  {currentStep === 'technician' ? 'Review Booking' : 'Continue'}
                  <ArrowRight size={16} />
                </motion.button>
              </div>
            )}
          </div>
        )}

        {/* View 2: Booking Confirmed Screen */}
        {booking.status === 'confirmed' && (
          <BookingConfirmation
            booking={booking}
            bookingId={bookingId}
            onTrackTechnician={handleTrackTechnician}
            onBookAnother={resetBooking}
          />
        )}

        {/* View 3: Live Technician Tracking Screen */}
        {booking.status === 'tracking' && (
          <TechnicianTracking
            booking={booking}
            bookingId={bookingId}
            onBackToBooking={() => setStatus('confirmed')}
            onCancelBooking={handleCancel}
          />
        )}

        {/* View 4: Cancelled State */}
        {booking.status === 'cancelled' && (
          <div
            className="glass-card"
            style={{
              textAlign: 'center',
              padding: '48px 24px',
              maxWidth: '560px',
              margin: '40px auto',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'color-mix(in srgb, #ef4444 15%, transparent)',
                color: '#ef4444',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 16px',
              }}
            >
              <RotateCcw size={28} />
            </div>
            <h2>Booking Cancelled</h2>
            <p style={{ color: 'var(--cool-muted)', fontSize: '0.9rem', margin: '8px 0 24px' }}>
              Your service request ({bookingId}) has been cancelled. No cancellation fees were charged.
            </p>
            <button
              type="button"
              className="cool-button cool-button-primary"
              onClick={resetBooking}
            >
              Book New Service
            </button>
          </div>
        )}

        <Footer />
      </div>
    </div>
  );
}
