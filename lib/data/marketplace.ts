export type UsedACListing = {
  id: string;
  brand: string;
  model: string;
  capacity: '1.0 Ton' | '1.5 Ton' | '1.8 Ton' | '2.0 Ton';
  type: 'Split AC' | 'Window AC' | 'Inverter AC';
  ageYears: number;
  condition: 'Like New' | 'Excellent' | 'Good' | 'Fair';
  healthScore: number; // 0-100%
  price: number;
  originalPrice: number;
  location: string;
  sellerName: string;
  sellerPhone: string;
  verified: boolean;
  warrantyDays: number;
  tone: 'cyan' | 'blue' | 'gold' | 'teal';
  description: string;
  refrigerant: string;
  starRating: number;
  inspectedDate: string;
  features: string[];
};

export const usedACListings: UsedACListing[] = [
  {
    id: 'uac-voltas-15',
    brand: 'Voltas',
    model: 'Vectra Prism 1.5T Inverter',
    capacity: '1.5 Ton',
    type: 'Inverter AC',
    ageYears: 1.5,
    condition: 'Like New',
    healthScore: 94,
    price: 21500,
    originalPrice: 38990,
    location: 'Indiranagar, Bengaluru',
    sellerName: 'Karthik Rao',
    sellerPhone: '+91 98451 22345',
    verified: true,
    warrantyDays: 90,
    tone: 'cyan',
    description: 'Barely used for 1 summer. Upgraded to a central VRF system. Fully serviced with R32 gas checked last month.',
    refrigerant: 'R-32',
    starRating: 5,
    inspectedDate: '2 days ago',
    features: ['Copper Condenser', 'Anti-dust Filter', 'Remote Included', 'Mounting Bracket Ready'],
  },
  {
    id: 'uac-daikin-18',
    brand: 'Daikin',
    model: 'FTKM Series 1.8T Coanda',
    capacity: '1.8 Ton',
    type: 'Split AC',
    ageYears: 2,
    condition: 'Excellent',
    healthScore: 91,
    price: 26900,
    originalPrice: 51900,
    location: 'Koramangala, Bengaluru',
    sellerName: 'Sunita Mehra',
    sellerPhone: '+91 98860 99412',
    verified: true,
    warrantyDays: 60,
    tone: 'blue',
    description: 'High efficiency Japanese compressor. Cools massive living rooms in 10 minutes. Relocating abroad.',
    refrigerant: 'R-32',
    starRating: 5,
    inspectedDate: '3 days ago',
    features: ['Coanda Airflow', 'PM 2.5 Filter', 'Silent Operation (19dB)', 'Stabilizer Free'],
  },
  {
    id: 'uac-lg-15',
    brand: 'LG',
    model: 'AI DUAL Inverter 1.5T',
    capacity: '1.5 Ton',
    type: 'Inverter AC',
    ageYears: 2.5,
    condition: 'Excellent',
    healthScore: 88,
    price: 19800,
    originalPrice: 42990,
    location: 'HSR Layout, Bengaluru',
    sellerName: 'Arjun Das',
    sellerPhone: '+91 97410 44589',
    verified: true,
    warrantyDays: 60,
    tone: 'teal',
    description: '6-in-1 convertible cooling. Ocean Black protection coating prevents corrosion. Freshly deep cleaned.',
    refrigerant: 'R-32',
    starRating: 4,
    inspectedDate: '1 week ago',
    features: ['Ocean Black Fin', 'Convertible 6-in-1', 'Smart ThinQ WiFi', 'Low Gas Detection'],
  },
  {
    id: 'uac-panasonic-10',
    brand: 'Panasonic',
    model: 'MiraIE Smart Inverter 1.0T',
    capacity: '1.0 Ton',
    type: 'Split AC',
    ageYears: 1,
    condition: 'Like New',
    healthScore: 96,
    price: 18200,
    originalPrice: 33490,
    location: 'Whitefield, Bengaluru',
    sellerName: 'Deepa V.',
    sellerPhone: '+91 99002 87114',
    verified: true,
    warrantyDays: 90,
    tone: 'gold',
    description: 'App-controlled smart AC for master bedroom. Extremely low power draw. Complete bill and box available.',
    refrigerant: 'R-32',
    starRating: 5,
    inspectedDate: 'Yesterday',
    features: ['MiraIE App Support', 'Voice Control (Alexa/Google)', 'Nanoe-G Purifier', 'Sleep Profile Mode'],
  },
  {
    id: 'uac-hitachi-20',
    brand: 'Hitachi',
    model: 'Kaze Plus 2.0T High Ambience',
    capacity: '2.0 Ton',
    type: 'Split AC',
    ageYears: 3,
    condition: 'Good',
    healthScore: 84,
    price: 24500,
    originalPrice: 58000,
    location: 'Jayanagar, Bengaluru',
    sellerName: 'Vijay Shankar',
    sellerPhone: '+91 94480 33219',
    verified: true,
    warrantyDays: 30,
    tone: 'cyan',
    description: 'Commercial grade cooling performance. Built to cool at 52°C ambient temperatures. Ideal for top floor duplexes.',
    refrigerant: 'R-410A',
    starRating: 4,
    inspectedDate: '5 days ago',
    features: ['Tropical Compressor', 'Auto Filter Clean', 'Kaimin Sensor', 'Heavy Duty Blower'],
  },
  {
    id: 'uac-carrier-10',
    brand: 'Carrier',
    model: 'Ecolook Window AC 1.0T',
    capacity: '1.0 Ton',
    type: 'Window AC',
    ageYears: 2,
    condition: 'Good',
    healthScore: 82,
    price: 12900,
    originalPrice: 27990,
    location: 'BTM Layout, Bengaluru',
    sellerName: 'Naveen Kumar',
    sellerPhone: '+91 96118 77501',
    verified: true,
    warrantyDays: 30,
    tone: 'blue',
    description: 'Reliable window unit for studio apartments. Easy plug-and-play installation without extra wall drilling.',
    refrigerant: 'R-32',
    starRating: 3,
    inspectedDate: '4 days ago',
    features: ['High Ambient Cooling', 'Hydrophilic Blue Fin', 'Sleep Mode', 'Energy Saver Timer'],
  },
];
