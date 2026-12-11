import type { BookingState, BookingStep, SavedAddress, StepDefinition } from './service.types';

export const BOOKING_STEPS: StepDefinition[] = [
  { id: 'service', label: 'Service', step: 1, description: 'Select the required AC service' },
  { id: 'issue', label: 'Issue', step: 2, description: 'Describe your AC problem' },
  { id: 'location', label: 'Location', step: 3, description: 'Set your service address' },
  { id: 'schedule', label: 'Schedule', step: 4, description: 'Choose date & time slot' },
  { id: 'technician', label: 'Technician', step: 5, description: 'Pick a verified specialist' },
  { id: 'confirm', label: 'Review & Pay', step: 6, description: 'Confirm and track' },
];

export const SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-home',
    label: 'Home',
    address: 'Flat 402, Palm Heights, 12th Main, Indiranagar, Bengaluru - 560038',
    landmark: 'Opposite Metro Pillar 84',
    isDefault: true,
    lat: 12.9784,
    lng: 77.6408,
  },
  {
    id: 'addr-office',
    label: 'Office',
    address: 'CoolCycle HQ, 5th Floor, WeWork Galaxy, Residency Rd, Bengaluru - 560025',
    landmark: 'Near Bangalore Club',
    isDefault: false,
    lat: 12.9719,
    lng: 77.6006,
  },
];

export const PRESET_AREAS = [
  'Indiranagar, Bengaluru',
  'Koramangala, Bengaluru',
  'Whitefield, Bengaluru',
  'HSR Layout, Bengaluru',
  'Jayanagar, Bengaluru',
  'BTM Layout, Bengaluru',
  'Electronic City, Bengaluru',
  'Marathahalli, Bengaluru',
  'Bellandur, Bengaluru',
];

export const PLATFORM_FEE = 49;
export const GST_RATE = 0.18; // 18% GST

export const INITIAL_BOOKING_STATE: BookingState = {
  service: null,
  issue: null,
  issueNote: '',
  location: {
    address: '',
    landmark: '',
    lat: null,
    lng: null,
  },
  date: null,
  timeSlot: null,
  technician: null,
  paymentMethod: 'online',
  status: 'draft',
};

export const TRACKING_MILESTONES = [
  { id: 'confirmed', label: 'Booking Confirmed', description: 'Request registered in system' },
  { id: 'assigned', label: 'Technician Assigned', description: 'Specialist allocated and prepped' },
  { id: 'en_route', label: 'En Route', description: 'Technician travelling with toolkit' },
  { id: 'in_progress', label: 'Service in Progress', description: 'Inspection & servicing underway' },
  { id: 'completed', label: 'Service Completed', description: 'Tested and verified running cold' },
] as const;
