'use client';

import { useCallback, useState } from 'react';
import { BOOKING_STEPS, INITIAL_BOOKING_STATE } from './service.constants';
import type {
  BookingState,
  BookingStatus,
  BookingStep,
  IssueType,
  LocationDetails,
  PaymentMethodType,
  ServiceType,
  Technician,
  TimeSlot,
} from './service.types';
import { getStepIndex } from './service.utils';
import { canProceed } from './service.validation';

export function useServiceBookingState() {
  const [currentStep, setCurrentStep] = useState<BookingStep>('service');
  const [completedSteps, setCompletedSteps] = useState<BookingStep[]>([]);
  const [booking, setBooking] = useState<BookingState>(INITIAL_BOOKING_STATE);
  const [bookingId, setBookingId] = useState<string>('');
  const [direction, setDirection] = useState<number>(1);

  const markStepComplete = useCallback((step: BookingStep) => {
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
  }, []);

  const goToStep = useCallback(
    (step: BookingStep) => {
      const fromIdx = getStepIndex(currentStep);
      const toIdx = getStepIndex(step);
      setDirection(toIdx > fromIdx ? 1 : -1);
      setCurrentStep(step);
    },
    [currentStep]
  );

  const nextStep = useCallback(() => {
    const idx = getStepIndex(currentStep);
    if (idx < BOOKING_STEPS.length - 1 && canProceed(currentStep, booking)) {
      markStepComplete(currentStep);
      setDirection(1);
      setCurrentStep(BOOKING_STEPS[idx + 1].id);
    }
  }, [currentStep, booking, markStepComplete]);

  const prevStep = useCallback(() => {
    const idx = getStepIndex(currentStep);
    if (idx > 0) {
      setDirection(-1);
      setCurrentStep(BOOKING_STEPS[idx - 1].id);
    }
  }, [currentStep]);

  const setService = useCallback((service: ServiceType) => {
    setBooking((b) => ({ ...b, service, issue: null }));
  }, []);

  const setIssue = useCallback((issue: IssueType) => {
    setBooking((b) => ({ ...b, issue }));
  }, []);

  const setIssueNote = useCallback((issueNote: string) => {
    setBooking((b) => ({ ...b, issueNote }));
  }, []);

  const setLocation = useCallback((location: LocationDetails) => {
    setBooking((b) => ({ ...b, location }));
  }, []);

  const setDate = useCallback((date: string) => {
    setBooking((b) => ({ ...b, date, timeSlot: null }));
  }, []);

  const setTimeSlot = useCallback((timeSlot: TimeSlot) => {
    setBooking((b) => ({ ...b, timeSlot }));
  }, []);

  const setTechnician = useCallback((technician: Technician) => {
    setBooking((b) => ({ ...b, technician }));
  }, []);

  const setPaymentMethod = useCallback((paymentMethod: PaymentMethodType) => {
    setBooking((b) => ({ ...b, paymentMethod }));
  }, []);

  const setStatus = useCallback((status: BookingStatus) => {
    setBooking((b) => ({ ...b, status }));
  }, []);

  const resetBooking = useCallback(() => {
    setBooking(INITIAL_BOOKING_STATE);
    setCurrentStep('service');
    setCompletedSteps([]);
    setBookingId('');
    setDirection(1);
  }, []);

  const isStepValid = canProceed(currentStep, booking);

  return {
    currentStep,
    completedSteps,
    booking,
    bookingId,
    direction,
    isStepValid,
    setBooking,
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
  };
}
