export type CoolingProduct = {
  id: string;
  brand: string;
  model: string;
  slug: string;
  type: 'Split AC' | 'Window AC' | 'Portable AC';
  capacity: '1.0 Ton' | '1.5 Ton' | '1.8 Ton' | '2.0 Ton';
  stars: 3 | 4 | 5;
  inverter: boolean;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  warranty: string;
  refrigerant: string;
  badge: string;
  tone: 'cyan' | 'blue' | 'gold' | 'teal';
  description: string;
  bestFor: string;
};

export const products: CoolingProduct[] = [
  {
    id: 'cc-breeze-pro-15',
    brand: 'CoolCycle Select',
    model: 'Breeze Pro 1.5T',
    slug: 'breeze-pro-1-5t',
    type: 'Split AC',
    capacity: '1.5 Ton',
    stars: 5,
    inverter: true,
    price: 39990,
    originalPrice: 45990,
    discount: 13,
    rating: 4.9,
    reviews: 184,
    warranty: '5Y compressor',
    refrigerant: 'R-32',
    badge: 'Best match',
    tone: 'cyan',
    description: 'Balanced cooling for typical bedrooms and compact living spaces with efficient inverter performance.',
    bestFor: '120–160 sq ft',
  },
  {
    id: 'cc-arctic-max-18',
    brand: 'CoolCycle Select',
    model: 'Arctic Max 1.8T',
    slug: 'arctic-max-1-8t',
    type: 'Split AC',
    capacity: '1.8 Ton',
    stars: 5,
    inverter: true,
    price: 47490,
    originalPrice: 52990,
    discount: 10,
    rating: 4.8,
    reviews: 96,
    warranty: '5Y compressor',
    refrigerant: 'R-32',
    badge: 'High capacity',
    tone: 'blue',
    description: 'Higher-capacity cooling for larger rooms, hotter conditions, and longer daily usage.',
    bestFor: '170–220 sq ft',
  },
  {
    id: 'cc-calm-air-15',
    brand: 'CoolCycle Select',
    model: 'CalmAir 1.5T',
    slug: 'calmair-1-5t',
    type: 'Split AC',
    capacity: '1.5 Ton',
    stars: 4,
    inverter: true,
    price: 34990,
    originalPrice: 38990,
    discount: 10,
    rating: 4.7,
    reviews: 142,
    warranty: '4Y compressor',
    refrigerant: 'R-32',
    badge: 'Value pick',
    tone: 'gold',
    description: 'A value-first option for customers who want inverter comfort without stretching the budget.',
    bestFor: '120–160 sq ft',
  },
  {
    id: 'cc-frost-line-20',
    brand: 'CoolCycle Select',
    model: 'FrostLine 2.0T',
    slug: 'frostline-2-0t',
    type: 'Split AC',
    capacity: '2.0 Ton',
    stars: 5,
    inverter: true,
    price: 52990,
    originalPrice: 57990,
    discount: 9,
    rating: 4.8,
    reviews: 73,
    warranty: '5Y compressor',
    refrigerant: 'R-32',
    badge: 'Room champion',
    tone: 'teal',
    description: 'Designed for spacious rooms that need confident, consistent cooling through peak summer.',
    bestFor: '200–280 sq ft',
  },
  {
    id: 'cc-breezebox-10',
    brand: 'CoolCycle Select',
    model: 'BreezeBox 1.0T',
    slug: 'breezebox-1-0t',
    type: 'Window AC',
    capacity: '1.0 Ton',
    stars: 3,
    inverter: false,
    price: 28990,
    originalPrice: 31990,
    discount: 9,
    rating: 4.5,
    reviews: 58,
    warranty: '3Y comprehensive',
    refrigerant: 'R-32',
    badge: 'Compact',
    tone: 'cyan',
    description: 'Compact window cooling for straightforward installations and smaller spaces.',
    bestFor: '80–120 sq ft',
  },
  {
    id: 'cc-airgo-portable',
    brand: 'CoolCycle Select',
    model: 'AirGo Portable',
    slug: 'airgo-portable',
    type: 'Portable AC',
    capacity: '1.0 Ton',
    stars: 4,
    inverter: false,
    price: 31990,
    originalPrice: 34990,
    discount: 9,
    rating: 4.4,
    reviews: 31,
    warranty: '2Y comprehensive',
    refrigerant: 'R-290',
    badge: 'Flexible',
    tone: 'blue',
    description: 'Portable cooling for renters, temporary setups, or spaces where fixed installation is difficult.',
    bestFor: '80–130 sq ft',
  },
  {
    id: 'cc-purebreeze-15',
    brand: 'CoolCycle Select',
    model: 'PureBreeze 1.5T',
    slug: 'purebreeze-1-5t',
    type: 'Split AC',
    capacity: '1.5 Ton',
    stars: 5,
    inverter: true,
    price: 42990,
    originalPrice: 46990,
    discount: 9,
    rating: 4.9,
    reviews: 119,
    warranty: '5Y compressor',
    refrigerant: 'R-32',
    badge: 'Quiet pick',
    tone: 'teal',
    description: 'A quiet, premium-feeling 1.5-ton option for bedrooms and work-from-home environments.',
    bestFor: '120–170 sq ft',
  },
];

export function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}
