// Domain types for Service Booking

export interface ServiceType {
  id: string;
  title: string;
  description: string;
  price: string;
  priceValue: number;
  duration: string;
  icon: string;
  popular?: boolean;
  tag?: string;
  features?: string[];
}

export interface IssueType {
  id: string;
  label: string;
  description: string;
  icon: string;
  services: string[];
}

export interface TimeSlot {
  id: string;
  label: string;
  period: 'morning' | 'afternoon' | 'evening';
  available: boolean;
}

export interface Technician {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  jobs: number;
  experience: string;
  availability: 'Available' | 'Busy' | 'Busy (2 jobs)';
  estimatedArrival: string;
  avatar: string;
  verified: boolean;
  badge?: string;
  phone?: string;
}

export interface SavedAddress {
  id: string;
  label: 'Home' | 'Office' | 'Other';
  address: string;
  landmark?: string;
  isDefault?: boolean;
  lat: number;
  lng: number;
}

export interface LocationDetails {
  address: string;
  landmark: string;
  lat: number | null;
  lng: number | null;
  isSaved?: boolean;
  savedId?: string;
}

export type PaymentMethodType = 'online' | 'cash';

export type BookingStatus = 'draft' | 'confirmed' | 'tracking' | 'completed' | 'cancelled';

export interface BookingState {
  service: ServiceType | null;
  issue: IssueType | null;
  issueNote: string;
  location: LocationDetails;
  date: string | null;
  timeSlot: TimeSlot | null;
  technician: Technician | null;
  paymentMethod: PaymentMethodType | null;
  status: BookingStatus;
  bookingId?: string;
}

export interface BookingRecord {
  id: string;
  createdAt: string;
  service: ServiceType;
  issue: IssueType;
  issueNote?: string;
  location: LocationDetails;
  date: string;
  timeSlot: TimeSlot;
  technician: Technician;
  paymentMethod: PaymentMethodType;
  status: BookingStatus;
  pricing: {
    basePrice: number;
    taxes: number;
    platformFee: number;
    total: number;
  };
  trackingStep?: number;
}

export type BookingStep =
  | 'service'
  | 'issue'
  | 'location'
  | 'schedule'
  | 'technician'
  | 'confirm';

export interface StepDefinition {
  id: BookingStep;
  label: string;
  step: number;
  description: string;
}
