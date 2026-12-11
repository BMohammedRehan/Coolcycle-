// Re-export all domain types and constants from features/services
export * from '@/features/services/service.types';
export * from '@/features/services/service.constants';
export * from '@/features/services/service.utils';
export * from '@/features/services/service.validation';

import {
  INITIAL_BOOKING_STATE,
  BOOKING_STEPS as FEATURE_BOOKING_STEPS,
} from '@/features/services/service.constants';
import type {
  IssueType,
  ServiceType,
  Technician,
  TimeSlot,
} from '@/features/services/service.types';

// Backward compatibility alias
export const initialBookingState = INITIAL_BOOKING_STATE;
export const BOOKING_STEPS = FEATURE_BOOKING_STEPS;

// Service Catalogue
export const services: ServiceType[] = [
  {
    id: 'installation',
    title: 'Installation',
    description: 'Professional AC installation with precision bracket mounting, copper piping, and safety testing.',
    price: 'From Rs.999',
    priceValue: 999,
    duration: '2-3 hrs',
    icon: 'Wrench',
    popular: true,
    tag: 'Most Popular',
    features: ['Precision wall mount', 'Vacuum & leak testing', 'Free electrical check', '30-day warranty'],
  },
  {
    id: 'maintenance',
    title: 'Maintenance',
    description: 'Deep foaming jet wash, air filter sanitization, cooling coil treatment, and gas pressure check.',
    price: 'From Rs.699',
    priceValue: 699,
    duration: '1-2 hrs',
    icon: 'Settings',
    popular: true,
    tag: 'Recommended',
    features: ['High-pressure jet wash', 'Anti-bacterial coating', 'Drain tray deep clean', 'Amperage reading'],
  },
  {
    id: 'repair',
    title: 'Repair',
    description: 'Expert diagnostics for abnormal sounds, water leaking, compressor issues, or power trip problems.',
    price: 'From Rs.499',
    priceValue: 499,
    duration: '1-3 hrs',
    icon: 'Hammer',
    features: ['Full system diagnostic', 'Genuine spare parts', '90-day parts warranty', 'Upfront pricing'],
  },
  {
    id: 'gas-refill',
    title: 'Gas Refill',
    description: 'Refrigerant top-up (R32, R410A) with nitrogen leak detection and pressure balancing for sub-zero cooling.',
    price: 'From Rs.1299',
    priceValue: 1299,
    duration: '1 hr',
    icon: 'Droplets',
    features: ['Nitrogen leak test', 'Certified refrigerant', 'Pressure gauge balancing', 'Cooling meter test'],
  },
  {
    id: 'inspection',
    title: 'Inspection',
    description: '24-point comprehensive AC health check: compressor health, capacitor rating, wiring, and thermal imaging.',
    price: 'From Rs.299',
    priceValue: 299,
    duration: '45 min',
    icon: 'Search',
    features: ['24-point checklist', 'Digital health report', 'Efficiency analysis', 'Zero obligation quote'],
  },
  {
    id: 'emergency',
    title: 'Emergency Service',
    description: 'Priority rapid technician dispatch within 45 minutes for urgent AC breakdowns during peak heat.',
    price: 'From Rs.1499',
    priceValue: 1499,
    duration: '30-60 min',
    icon: 'Zap',
    tag: 'Fast Track 45m',
    features: ['Guaranteed arrival <45m', 'Senior technician dispatch', 'Priority parts supply', '24/7 hotline support'],
  },
];

// Issue Catalogue
export const issues: IssueType[] = [
  {
    id: 'not-cooling',
    label: 'Not cooling properly',
    description: 'AC runs continuously but the room remains warm and humid',
    icon: 'Thermometer',
    services: ['repair', 'gas-refill', 'maintenance'],
  },
  {
    id: 'water-leak',
    label: 'Water leaking indoor',
    description: 'Water dripping or splashing from the indoor blower unit',
    icon: 'Droplets',
    services: ['repair', 'maintenance'],
  },
  {
    id: 'noisy',
    label: 'Making strange noise',
    description: 'Rattling, humming, high-pitch screeching, or vibration sounds',
    icon: 'Volume2',
    services: ['repair', 'inspection'],
  },
  {
    id: 'not-turning-on',
    label: 'Not turning on',
    description: 'No display, no beep, outdoor compressor completely unresponsive',
    icon: 'PowerOff',
    services: ['repair', 'emergency'],
  },
  {
    id: 'bad-smell',
    label: 'Bad or musty smell',
    description: 'Foul mildew, burning smell, or chemical odor when turned on',
    icon: 'Wind',
    services: ['maintenance', 'inspection'],
  },
  {
    id: 'error-code',
    label: 'Error code on display',
    description: 'Digital display flashing code like E1, E6, F3, or blinking timer LED',
    icon: 'Monitor',
    services: ['repair', 'emergency'],
  },
  {
    id: 'remote-issue',
    label: 'Remote not responding',
    description: 'Remote fails to toggle temperature, modes, or turn AC on',
    icon: 'Smartphone',
    services: ['repair', 'inspection'],
  },
  {
    id: 'high-power',
    label: 'Excessive electricity bill',
    description: 'Sudden spike in power consumption without increased usage',
    icon: 'Zap',
    services: ['maintenance', 'inspection', 'gas-refill'],
  },
  {
    id: 'new-install',
    label: 'New AC unit installation',
    description: 'Fresh unboxing and installation of Split or Inverter AC',
    icon: 'Wrench',
    services: ['installation'],
  },
  {
    id: 'routine',
    label: 'Seasonal pre-summer service',
    description: 'Routine maintenance and filter jet cleaning before summer',
    icon: 'RefreshCw',
    services: ['maintenance'],
  },
];

// Time Slots
export const timeSlots: TimeSlot[] = [
  { id: 'ts-0800', label: '08:00 - 09:00 AM', period: 'morning', available: true },
  { id: 'ts-0900', label: '09:00 - 10:00 AM', period: 'morning', available: true },
  { id: 'ts-1000', label: '10:00 - 11:00 AM', period: 'morning', available: false },
  { id: 'ts-1100', label: '11:00 AM - 12:00 PM', period: 'morning', available: true },
  { id: 'ts-1200', label: '12:00 - 01:00 PM', period: 'afternoon', available: true },
  { id: 'ts-1400', label: '02:00 - 03:00 PM', period: 'afternoon', available: true },
  { id: 'ts-1500', label: '03:00 - 04:00 PM', period: 'afternoon', available: false },
  { id: 'ts-1600', label: '04:00 - 05:00 PM', period: 'afternoon', available: true },
  { id: 'ts-1700', label: '05:00 - 06:00 PM', period: 'evening', available: true },
  { id: 'ts-1800', label: '06:00 - 07:00 PM', period: 'evening', available: true },
];

// Technicians
export const technicians: Technician[] = [
  {
    id: 'tech-001',
    name: 'Rajesh Kumar',
    specialty: 'Split AC & Inverter Specialist',
    rating: 4.9,
    reviews: 342,
    jobs: 884,
    experience: '8 yrs',
    availability: 'Available',
    estimatedArrival: '25-35 min',
    avatar: 'RK',
    verified: true,
    badge: 'Master Tech',
    phone: '+91 98450 12345',
  },
  {
    id: 'tech-002',
    name: 'Suresh Patel',
    specialty: 'Gas Pressure & Leakage Expert',
    rating: 4.8,
    reviews: 215,
    jobs: 670,
    experience: '6 yrs',
    availability: 'Available',
    estimatedArrival: '35-45 min',
    avatar: 'SP',
    verified: true,
    badge: 'HVAC Certified',
    phone: '+91 98450 67890',
  },
  {
    id: 'tech-003',
    name: 'Amit Sharma',
    specialty: 'Electrical PCB & Emergency Service',
    rating: 4.9,
    reviews: 180,
    jobs: 450,
    experience: '7 yrs',
    availability: 'Available',
    estimatedArrival: '15-25 min',
    avatar: 'AS',
    verified: true,
    badge: 'Top Rated',
    phone: '+91 98450 24680',
  },
  {
    id: 'tech-004',
    name: 'Priya Nair',
    specialty: 'Diagnostic & Smart Inverter ACs',
    rating: 4.9,
    reviews: 128,
    jobs: 310,
    experience: '5 yrs',
    availability: 'Available',
    estimatedArrival: '30-40 min',
    avatar: 'PN',
    verified: true,
    badge: 'Precision Pro',
    phone: '+91 98450 13579',
  },
  {
    id: 'tech-005',
    name: 'Vikram Singh',
    specialty: 'Commercial & Cassette AC Systems',
    rating: 4.7,
    reviews: 95,
    jobs: 248,
    experience: '4 yrs',
    availability: 'Busy (2 jobs)',
    estimatedArrival: '60-80 min',
    avatar: 'VS',
    verified: true,
    badge: 'Heavy Duty',
    phone: '+91 98450 99887',
  },
];
