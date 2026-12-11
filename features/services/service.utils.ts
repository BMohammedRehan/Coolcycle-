import { BOOKING_STEPS, GST_RATE, PLATFORM_FEE } from './service.constants';
import type { BookingStep } from './service.types';

export function formatDate(isoDate: string): string {
  if (!isoDate) return '—';
  // Avoid timezone mismatch by parsing YYYY-MM-DD components directly
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;

  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateBookingId(): string {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `CC-${randomNum}`;
}

export function calculatePricing(basePrice: number) {
  const taxes = Math.round(basePrice * GST_RATE);
  const platformFee = basePrice > 0 ? PLATFORM_FEE : 0;
  const total = basePrice + taxes + platformFee;

  return {
    basePrice,
    platformFee,
    taxes,
    total,
  };
}

export function getStepIndex(step: BookingStep): number {
  return BOOKING_STEPS.findIndex((s) => s.id === step);
}

export function buildCalendar(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(d);
  }
  return days;
}
