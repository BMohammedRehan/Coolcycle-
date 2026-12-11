'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { products, CoolingProduct } from '@/lib/data/products';
import { usedACListings, UsedACListing } from '@/lib/data/marketplace';
import type { BookingState } from '@/features/services/service.types';

export type CartItem = {
  product: CoolingProduct;
  quantity: number;
};

export type OrderItem = {
  id: string;
  orderNumber: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    street: string;
    city: string;
    pincode: string;
    landmark?: string;
  };
  paymentMethod: string;
  estimatedDelivery: string;
  trackingSteps: {
    title: string;
    description: string;
    date: string;
    completed: boolean;
  }[];
};

export type PersistedServiceBooking = {
  id: string;
  bookingNumber: string;
  createdAt: string;
  serviceId: string;
  serviceTitle: string;
  servicePrice: number;
  issueLabel?: string;
  issueNote?: string;
  address: string;
  date: string;
  timeSlot: string;
  technician: {
    id: string;
    name: string;
    specialty: string;
    rating: number;
    phone?: string;
    avatar: string;
    badge?: string;
  };
  paymentMethod: string;
  status: 'confirmed' | 'assigned' | 'en_route' | 'in_progress' | 'completed' | 'cancelled';
  trackingStepIndex: number;
};

export type AppNotification = {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'order' | 'service' | 'marketplace' | 'reward' | 'system';
  link: string;
};

export type RewardBadge = {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
};

export type RewardCoupon = {
  id: string;
  code: string;
  discount: string;
  minSpend: number;
  pointsCost: number;
  redeemed: boolean;
};

interface AppContextType {
  // Theme
  dark: boolean;
  toggleTheme: () => void;
  setThemeMode: (isDark: boolean) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: CoolingProduct, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartTax: number;
  cartTotal: number;

  // Orders
  orders: OrderItem[];
  placeOrder: (orderData: Omit<OrderItem, 'id' | 'orderNumber' | 'date' | 'status' | 'trackingSteps'>) => OrderItem;
  getOrderById: (id: string) => OrderItem | undefined;

  // Service Bookings
  serviceBookings: PersistedServiceBooking[];
  addServiceBooking: (bookingState: BookingState) => PersistedServiceBooking;
  getServiceBookingById: (id: string) => PersistedServiceBooking | undefined;
  advanceBookingStatus: (id: string) => void;
  updateBookingStatus: (id: string, status: PersistedServiceBooking['status']) => void;

  // Marketplace
  marketplaceListings: UsedACListing[];
  addMarketplaceListing: (listing: Omit<UsedACListing, 'id' | 'verified' | 'inspectedDate'>) => UsedACListing;
  getListingById: (id: string) => UsedACListing | undefined;

  // Notifications
  notifications: AppNotification[];
  unreadCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;

  // Rewards
  points: number;
  tier: string;
  streak: number;
  badges: RewardBadge[];
  coupons: RewardCoupon[];
  redeemCoupon: (couponId: string) => boolean;
  addPoints: (amount: number, reason: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const SEED_ORDERS: OrderItem[] = [
  {
    id: 'ord-88391',
    orderNumber: 'CC-88391',
    date: '2026-09-02',
    items: [
      {
        product: products[0],
        quantity: 1,
      },
    ],
    subtotal: 39990,
    tax: 7198,
    total: 47188,
    status: 'Delivered',
    customer: {
      name: 'Rehan Ahmed',
      email: 'rehan@coolcycle.ai',
      phone: '+91 98450 11223',
    },
    shippingAddress: {
      street: 'Flat 402, Palm Heights, 12th Main, Indiranagar',
      city: 'Bengaluru',
      pincode: '560038',
      landmark: 'Opposite Metro Pillar 84',
    },
    paymentMethod: 'UPI (Google Pay)',
    estimatedDelivery: 'Delivered on Sep 05, 2026',
    trackingSteps: [
      { title: 'Order Placed', description: 'Payment verified & order created', date: 'Sep 02, 10:30 AM', completed: true },
      { title: 'Processing', description: 'Packed at CoolCycle Central Warehouse', date: 'Sep 02, 04:15 PM', completed: true },
      { title: 'Shipped', description: 'Dispatched via CoolCycle Express Logistics', date: 'Sep 03, 09:00 AM', completed: true },
      { title: 'Out for Delivery', description: 'Courier partner is in your neighborhood', date: 'Sep 05, 11:30 AM', completed: true },
      { title: 'Delivered', description: 'Delivered and verified in pristine condition', date: 'Sep 05, 02:45 PM', completed: true },
    ],
  },
  {
    id: 'ord-92144',
    orderNumber: 'CC-92144',
    date: '2026-09-07',
    items: [
      {
        product: products[1],
        quantity: 1,
      },
    ],
    subtotal: 47490,
    tax: 8548,
    total: 56038,
    status: 'Shipped',
    customer: {
      name: 'Rehan Ahmed',
      email: 'rehan@coolcycle.ai',
      phone: '+91 98450 11223',
    },
    shippingAddress: {
      street: 'Flat 402, Palm Heights, 12th Main, Indiranagar',
      city: 'Bengaluru',
      pincode: '560038',
      landmark: 'Opposite Metro Pillar 84',
    },
    paymentMethod: 'Credit Card (HDFC ****4190)',
    estimatedDelivery: 'Arriving Tomorrow by 2:00 PM',
    trackingSteps: [
      { title: 'Order Placed', description: 'Order confirmed and authorized', date: 'Sep 07, 02:10 PM', completed: true },
      { title: 'Processing', description: 'Assigned serial #CC-ARC-9042', date: 'Sep 07, 05:40 PM', completed: true },
      { title: 'Shipped', description: 'In transit from Bangalore Hub 2', date: 'Sep 08, 08:30 AM', completed: true },
      { title: 'Out for Delivery', description: 'Scheduled for doorstep dispatch', date: 'Estimated Sep 09', completed: false },
      { title: 'Delivered', description: 'Installation technician will arrive 1h after', date: 'Estimated Sep 09', completed: false },
    ],
  },
];

const SEED_BOOKINGS: PersistedServiceBooking[] = [
  {
    id: 'svc-bk-7712',
    bookingNumber: 'CC-SVC-7712',
    createdAt: '2026-09-08 09:15 AM',
    serviceId: 'maintenance',
    serviceTitle: 'Jet Wash & Deep Coil Maintenance',
    servicePrice: 699,
    issueLabel: 'Seasonal pre-summer service',
    issueNote: 'Please check gas pressure and clean indoor blower filter.',
    address: 'Flat 402, Palm Heights, 12th Main, Indiranagar, Bengaluru - 560038',
    date: '2026-09-08',
    timeSlot: '02:00 - 03:00 PM',
    technician: {
      id: 'tech-001',
      name: 'Rajesh Kumar',
      specialty: 'Split AC & Inverter Specialist',
      rating: 4.9,
      phone: '+91 98450 12345',
      avatar: 'RK',
      badge: 'Master Tech',
    },
    paymentMethod: 'Online UPI',
    status: 'en_route',
    trackingStepIndex: 2,
  },
  {
    id: 'svc-bk-5401',
    bookingNumber: 'CC-SVC-5401',
    createdAt: '2026-08-14 11:20 AM',
    serviceId: 'installation',
    serviceTitle: 'Precision Bracket Installation',
    servicePrice: 999,
    issueLabel: 'New AC unit installation',
    address: 'Flat 402, Palm Heights, 12th Main, Indiranagar, Bengaluru - 560038',
    date: '2026-08-15',
    timeSlot: '11:00 AM - 12:00 PM',
    technician: {
      id: 'tech-003',
      name: 'Amit Sharma',
      specialty: 'Electrical PCB & Emergency Service',
      rating: 4.9,
      phone: '+91 98450 24680',
      avatar: 'AS',
      badge: 'Top Rated',
    },
    paymentMethod: 'Cash on Service',
    status: 'completed',
    trackingStepIndex: 4,
  },
];

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Technician En Route 🛵',
    message: 'Rajesh Kumar is on the way for your AC Maintenance (ETA 18 mins).',
    timestamp: '10 mins ago',
    read: false,
    type: 'service',
    link: '/services/svc-bk-7712',
  },
  {
    id: 'notif-2',
    title: 'Order Dispatched 📦',
    message: 'Your Arctic Max 1.8T (Order #CC-92144) is out for transit.',
    timestamp: '2 hours ago',
    read: false,
    type: 'order',
    link: '/orders/ord-92144',
  },
  {
    id: 'notif-3',
    title: 'CoolPoints Unlocked ✨',
    message: 'You earned +250 CoolPoints for completing your seasonal AC tune-up.',
    timestamp: '1 day ago',
    read: true,
    type: 'reward',
    link: '/rewards',
  },
  {
    id: 'notif-4',
    title: 'New Used AC Match Available ❄️',
    message: 'A verified Daikin 1.8T was just listed near Indiranagar at ₹26,900.',
    timestamp: '2 days ago',
    read: true,
    type: 'marketplace',
    link: '/marketplace/uac-daikin-18',
  },
];

const SEED_BADGES: RewardBadge[] = [
  { id: 'b-first-chill', title: 'First Chill', description: 'Purchased your first AC or booked a service', icon: '❄️', unlocked: true, unlockedAt: 'Aug 2026' },
  { id: 'b-eco-saver', title: 'Eco Guardian', description: 'Choose a 5-star inverter rated cooling unit', icon: '🌱', unlocked: true, unlockedAt: 'Sep 2026' },
  { id: 'b-service-pro', title: 'Maintenance Ace', description: 'Completed 2 scheduled seasonal maintenance cycles', icon: '🔧', unlocked: true, unlockedAt: 'Sep 2026' },
  { id: 'b-cycler', title: 'Re-Cycle Champion', description: 'List or purchase an AC through the Used Marketplace', icon: '♻️', unlocked: false },
  { id: 'b-streak-master', title: '14-Day Streak', description: 'Checked energy insights 14 days consistently', icon: '🔥', unlocked: true, unlockedAt: 'Sep 2026' },
  { id: 'b-reviewer', title: 'Trusted Critic', description: 'Submit verified feedback for a technician or product', icon: '⭐', unlocked: false },
];

const SEED_COUPONS: RewardCoupon[] = [
  { id: 'c-serv-100', code: 'CHILL100', discount: '₹100 Off', minSpend: 499, pointsCost: 200, redeemed: false },
  { id: 'c-serv-250', code: 'PROSERVICE250', discount: '₹250 Off', minSpend: 999, pointsCost: 450, redeemed: false },
  { id: 'c-ac-1000', code: 'COOLNEW1000', discount: '₹1,000 Off', minSpend: 30000, pointsCost: 1000, redeemed: false },
  { id: 'c-used-500', code: 'SECONDCHILL500', discount: '₹500 Off', minSpend: 15000, pointsCost: 600, redeemed: false },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>(SEED_ORDERS);
  const [serviceBookings, setServiceBookings] = useState<PersistedServiceBooking[]>(SEED_BOOKINGS);
  const [marketplaceListings, setMarketplaceListings] = useState<UsedACListing[]>(usedACListings);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [points, setPoints] = useState(1450);
  const [streak, setStreak] = useState(14);
  const [badges, setBadges] = useState<RewardBadge[]>(SEED_BADGES);
  const [coupons, setCoupons] = useState<RewardCoupon[]>(SEED_COUPONS);
  const [mounted, setMounted] = useState(false);

  // Initialize from LocalStorage
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('coolcycle_theme');
      if (savedTheme) {
        const isDark = savedTheme === 'dark';
        setDark(isDark);
        document.documentElement.dataset.theme = savedTheme;
      }

      const savedCart = localStorage.getItem('coolcycle_cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }

      const savedOrders = localStorage.getItem('coolcycle_orders');
      if (savedOrders) setOrders(JSON.parse(savedOrders));

      const savedServices = localStorage.getItem('coolcycle_services');
      if (savedServices) setServiceBookings(JSON.parse(savedServices));

      const savedListings = localStorage.getItem('coolcycle_marketplace');
      if (savedListings) setMarketplaceListings(JSON.parse(savedListings));

      const savedNotifs = localStorage.getItem('coolcycle_notifs');
      if (savedNotifs) setNotifications(JSON.parse(savedNotifs));

      const savedPoints = localStorage.getItem('coolcycle_points');
      if (savedPoints) setPoints(Number(savedPoints));
    } catch {
      // fallback
    }
    setMounted(true);
  }, []);

  // Sync Theme
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try {
      localStorage.setItem('coolcycle_theme', dark ? 'dark' : 'light');
    } catch {}
  }, [dark, mounted]);

  // Sync Cart
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem('coolcycle_cart', JSON.stringify(cart));
    } catch {}
  }, [cart, mounted]);

  // Sync Orders
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem('coolcycle_orders', JSON.stringify(orders));
    } catch {}
  }, [orders, mounted]);

  // Sync Services
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem('coolcycle_services', JSON.stringify(serviceBookings));
    } catch {}
  }, [serviceBookings, mounted]);

  // Sync Marketplace
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem('coolcycle_marketplace', JSON.stringify(marketplaceListings));
    } catch {}
  }, [marketplaceListings, mounted]);

  // Sync Notifications
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem('coolcycle_notifs', JSON.stringify(notifications));
    } catch {}
  }, [notifications, mounted]);

  // Cart actions
  const addToCart = (product: CoolingProduct, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    addNotification({
      title: 'Added to Cart 🛒',
      message: `${product.model} was added to your cart.`,
      type: 'order',
      link: '/cart',
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
    [cart]
  );
  const cartTax = useMemo(() => Math.round(cartSubtotal * 0.18), [cartSubtotal]);
  const cartTotal = useMemo(() => cartSubtotal + cartTax, [cartSubtotal, cartTax]);

  // Orders
  const placeOrder = (orderData: Omit<OrderItem, 'id' | 'orderNumber' | 'date' | 'status' | 'trackingSteps'>) => {
    const rawId = `ord-${Date.now().toString().slice(-5)}`;
    const orderNumber = `CC-${Date.now().toString().slice(-5)}`;
    const newOrder: OrderItem = {
      ...orderData,
      id: rawId,
      orderNumber,
      date: new Date().toISOString().split('T')[0],
      status: 'Confirmed',
      trackingSteps: [
        { title: 'Order Placed', description: 'Order created & verified', date: 'Just now', completed: true },
        { title: 'Processing', description: 'Allocating unit from distribution hub', date: 'Estimated today', completed: true },
        { title: 'Shipped', description: 'Dispatched with installation kit', date: 'Estimated tomorrow', completed: false },
        { title: 'Out for Delivery', description: 'Technician on schedule', date: 'Estimated in 2 days', completed: false },
        { title: 'Delivered', description: 'Delivered & tested cold', date: 'Estimated in 2 days', completed: false },
      ],
    };
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    addPoints(Math.round(orderData.total / 100), 'Purchase AC Reward');
    addNotification({
      title: 'Order Confirmed! 🎉',
      message: `Order #${orderNumber} for ${orderData.items.length} item(s) has been placed successfully.`,
      type: 'order',
      link: `/orders/${rawId}`,
    });
    return newOrder;
  };

  const getOrderById = (id: string) => orders.find((o) => o.id === id || o.orderNumber === id);

  // Services
  const addServiceBooking = (bookingState: BookingState): PersistedServiceBooking => {
    const num = Math.floor(1000 + Math.random() * 9000);
    const id = `svc-bk-${num}`;
    const newBooking: PersistedServiceBooking = {
      id,
      bookingNumber: `CC-SVC-${num}`,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      serviceId: bookingState.service?.id || 'maintenance',
      serviceTitle: bookingState.service?.title || 'AC Service',
      servicePrice: bookingState.service?.priceValue || 699,
      issueLabel: bookingState.issue?.label,
      issueNote: bookingState.issueNote,
      address: bookingState.location.address || 'Indiranagar, Bengaluru',
      date: bookingState.date || 'Today',
      timeSlot: bookingState.timeSlot?.label || '02:00 - 03:00 PM',
      technician: bookingState.technician || {
        id: 'tech-001',
        name: 'Rajesh Kumar',
        specialty: 'Split AC & Inverter Specialist',
        rating: 4.9,
        phone: '+91 98450 12345',
        avatar: 'RK',
        badge: 'Master Tech',
      },
      paymentMethod: bookingState.paymentMethod === 'online' ? 'Online UPI' : 'Cash on Service',
      status: 'confirmed',
      trackingStepIndex: 0,
    };

    setServiceBookings((prev) => [newBooking, ...prev]);
    addPoints(100, 'Service Booking Reward');
    addNotification({
      title: 'Service Booking Confirmed! 🔧',
      message: `${newBooking.serviceTitle} confirmed for ${newBooking.date} (${newBooking.timeSlot}).`,
      type: 'service',
      link: `/services/${id}`,
    });
    return newBooking;
  };

  const getServiceBookingById = (id: string) =>
    serviceBookings.find((s) => s.id === id || s.bookingNumber === id);

  const advanceBookingStatus = (id: string) => {
    const statusCycle: PersistedServiceBooking['status'][] = [
      'confirmed',
      'assigned',
      'en_route',
      'in_progress',
      'completed',
    ];

    setServiceBookings((prev) =>
      prev.map((booking) => {
        if (booking.id === id) {
          const nextIndex = Math.min(booking.trackingStepIndex + 1, 4);
          return {
            ...booking,
            trackingStepIndex: nextIndex,
            status: statusCycle[nextIndex],
          };
        }
        return booking;
      })
    );
  };

  const updateBookingStatus = (id: string, status: PersistedServiceBooking['status']) => {
    setServiceBookings((prev) =>
      prev.map((booking) => {
        if (booking.id === id) {
          return { ...booking, status };
        }
        return booking;
      })
    );
  };

  // Marketplace
  const addMarketplaceListing = (listing: Omit<UsedACListing, 'id' | 'verified' | 'inspectedDate'>) => {
    const num = Math.floor(1000 + Math.random() * 9000);
    const id = `uac-${listing.brand.toLowerCase()}-${num}`;
    const newListing: UsedACListing = {
      ...listing,
      id,
      verified: true,
      inspectedDate: 'Just now',
    };
    setMarketplaceListings((prev) => [newListing, ...prev]);
    addPoints(150, 'Listed Used AC on Marketplace');
    addNotification({
      title: 'Used AC Listing Approved! ♻️',
      message: `Your ${listing.brand} ${listing.model} is now live on the marketplace.`,
      type: 'marketplace',
      link: `/marketplace/${id}`,
    });
    return newListing;
  };

  const getListingById = (id: string) =>
    marketplaceListings.find((l) => l.id === id);

  // Notifications
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addNotification = (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const id = `notif-${Date.now()}`;
    const newNotif: AppNotification = {
      ...notification,
      id,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Rewards
  const addPoints = (amount: number, reason: string) => {
    setPoints((p) => {
      const updated = p + amount;
      try {
        localStorage.setItem('coolcycle_points', String(updated));
      } catch {}
      return updated;
    });
  };

  const redeemCoupon = (couponId: string): boolean => {
    const coupon = coupons.find((c) => c.id === couponId);
    if (!coupon || coupon.redeemed || points < coupon.pointsCost) return false;

    setPoints((p) => p - coupon.pointsCost);
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, redeemed: true } : c))
    );
    addNotification({
      title: 'Coupon Unlocked! 🏷️',
      message: `Use code ${coupon.code} to get ${coupon.discount} on your next order.`,
      type: 'reward',
      link: '/rewards',
    });
    return true;
  };

  const tier = useMemo(() => {
    if (points >= 3000) return 'Diamond Glacier';
    if (points >= 1800) return 'Gold Arctic';
    if (points >= 800) return 'Silver Chiller';
    return 'Bronze Breeze';
  }, [points]);

  return (
    <AppContext.Provider
      value={{
        dark,
        toggleTheme: () => setDark((d) => !d),
        setThemeMode: (isDark) => setDark(isDark),
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        cartTax,
        cartTotal,
        orders,
        placeOrder,
        getOrderById,
        serviceBookings,
        addServiceBooking,
        getServiceBookingById,
        advanceBookingStatus,
        updateBookingStatus,
        marketplaceListings,
        addMarketplaceListing,
        getListingById,
        notifications,
        unreadCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addNotification,
        points,
        tier,
        streak,
        badges,
        coupons,
        redeemCoupon,
        addPoints,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
