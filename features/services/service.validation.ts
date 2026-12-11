import type { BookingState, BookingStep } from './service.types';

export function validateStep(
  step: BookingStep,
  state: BookingState
): { isValid: boolean; message?: string } {
  switch (step) {
    case 'service':
      if (!state.service) {
        return { isValid: false, message: 'Please select an AC service to continue' };
      }
      return { isValid: true };

    case 'issue':
      if (!state.issue) {
        return { isValid: false, message: 'Please select the primary issue or symptom' };
      }
      return { isValid: true };

    case 'location':
      if (!state.location.address || state.location.address.trim().length < 5) {
        return { isValid: false, message: 'Please enter a valid service address' };
      }
      return { isValid: true };

    case 'schedule':
      if (!state.date) {
        return { isValid: false, message: 'Please choose a preferred service date' };
      }
      if (!state.timeSlot) {
        return { isValid: false, message: 'Please choose an available time slot' };
      }
      return { isValid: true };

    case 'technician':
      if (!state.technician) {
        return { isValid: false, message: 'Please select a technician' };
      }
      return { isValid: true };

    case 'confirm':
      if (!state.paymentMethod) {
        return { isValid: false, message: 'Please select a payment method' };
      }
      return { isValid: isBookingReady(state) };

    default:
      return { isValid: false };
  }
}

export function canProceed(step: BookingStep, state: BookingState): boolean {
  return validateStep(step, state).isValid;
}

export function isBookingReady(state: BookingState): boolean {
  return (
    !!state.service &&
    !!state.issue &&
    !!state.location.address &&
    state.location.address.trim().length >= 5 &&
    !!state.date &&
    !!state.timeSlot &&
    !!state.technician &&
    !!state.paymentMethod
  );
}
