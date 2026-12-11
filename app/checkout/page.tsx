'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  QrCode,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/data/products';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, cartTax, cartTotal, placeOrder } = useApp();

  const [customer, setCustomer] = useState({
    name: 'Rehan Ahmed',
    email: 'rehan@coolcycle.ai',
    phone: '+91 98450 11223',
  });

  const [address, setAddress] = useState({
    street: 'Flat 402, Palm Heights, 12th Main, Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
    landmark: 'Opposite Metro Pillar 84',
  });

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi');
  const [submitting, setSubmitting] = useState(false);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      router.push('/shop');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const paymentLabel =
        paymentMethod === 'upi'
          ? 'UPI (Google Pay / PhonePe)'
          : paymentMethod === 'card'
          ? 'Credit / Debit Card'
          : paymentMethod === 'netbanking'
          ? 'Net Banking'
          : 'Cash on Delivery';

      const order = placeOrder({
        items: [...cart],
        subtotal: cartSubtotal,
        tax: cartTax,
        total: cartTotal,
        customer,
        shippingAddress: address,
        paymentMethod: paymentLabel,
        estimatedDelivery: 'Arriving in 2 days (10:00 AM - 02:00 PM)',
      });

      router.push(`/orders/${order.id}`);
    }, 900);
  };

  return (
    <main className="landing-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-16">
        <div className="mb-8">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--cool-muted)] hover:text-[var(--cool-text)] mb-3"
          >
            <ArrowLeft size={14} /> Back to Cart
          </Link>
          <div className="eyebrow">Simulated Checkout</div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-[var(--cool-text)]">
            Complete Your Order
          </h1>
        </div>

        <form onSubmit={handlePlaceOrder}>
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Left Forms */}
            <div className="lg:col-span-8 space-y-6">
              {/* Step 1: Customer Contact */}
              <div className="glass-card p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[var(--cool-primary)] text-[#042A3A] text-xs font-black flex items-center justify-center">
                    1
                  </span>
                  <h3 className="text-base font-black text-[var(--cool-text)]">
                    Customer Details
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  <div>
                    <label className="text-xs font-bold text-[var(--cool-muted)] block mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[var(--cool-border)] bg-[var(--cool-surface-strong)] text-sm font-semibold text-[var(--cool-text)] outline-none focus:border-[var(--cool-primary)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[var(--cool-muted)] block mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[var(--cool-border)] bg-[var(--cool-surface-strong)] text-sm font-semibold text-[var(--cool-text)] outline-none focus:border-[var(--cool-primary)]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-[var(--cool-muted)] block mb-1.5">
                      Mobile Number (For Delivery Updates)
                    </label>
                    <input
                      type="tel"
                      required
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[var(--cool-border)] bg-[var(--cool-surface-strong)] text-sm font-semibold text-[var(--cool-text)] outline-none focus:border-[var(--cool-primary)]"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Shipping Address */}
              <div className="glass-card p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[var(--cool-primary)] text-[#042A3A] text-xs font-black flex items-center justify-center">
                    2
                  </span>
                  <h3 className="text-base font-black text-[var(--cool-text)]">
                    Delivery Address
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-[var(--cool-muted)] block mb-1.5">
                      Flat / House No. / Street / Area
                    </label>
                    <input
                      type="text"
                      required
                      value={address.street}
                      onChange={(e) => setAddress({ ...address, street: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[var(--cool-border)] bg-[var(--cool-surface-strong)] text-sm font-semibold text-[var(--cool-text)] outline-none focus:border-[var(--cool-primary)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[var(--cool-muted)] block mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[var(--cool-border)] bg-[var(--cool-surface-strong)] text-sm font-semibold text-[var(--cool-text)] outline-none focus:border-[var(--cool-primary)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[var(--cool-muted)] block mb-1.5">
                      Pincode
                    </label>
                    <input
                      type="text"
                      required
                      value={address.pincode}
                      onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[var(--cool-border)] bg-[var(--cool-surface-strong)] text-sm font-semibold text-[var(--cool-text)] outline-none focus:border-[var(--cool-primary)]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-[var(--cool-muted)] block mb-1.5">
                      Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      value={address.landmark}
                      onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[var(--cool-border)] bg-[var(--cool-surface-strong)] text-sm font-semibold text-[var(--cool-text)] outline-none focus:border-[var(--cool-primary)]"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Payment Method */}
              <div className="glass-card p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[var(--cool-primary)] text-[#042A3A] text-xs font-black flex items-center justify-center">
                    3
                  </span>
                  <h3 className="text-base font-black text-[var(--cool-text)]">
                    Payment Method (Simulated)
                  </h3>
                </div>

                <div className="grid gap-3 pt-2">
                  {[
                    { id: 'upi', title: 'Instant UPI / QR Code', desc: 'Google Pay, PhonePe, Paytm, BHIM', icon: QrCode },
                    { id: 'card', title: 'Credit / Debit Card', desc: 'Visa, MasterCard, RuPay, Diners', icon: CreditCard },
                    { id: 'netbanking', title: 'Net Banking', desc: 'HDFC, ICICI, SBI, Axis, and 40+ banks', icon: Wallet },
                    { id: 'cod', title: 'Pay on Delivery / Installation', desc: 'Pay technician or courier upon physical delivery', icon: Truck },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    const isSelected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                        className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? 'border-[var(--cool-primary)] bg-[var(--cool-primary)]/10 ring-1 ring-[var(--cool-primary)]'
                            : 'border-[var(--cool-border)] bg-[var(--cool-surface-strong)] hover:border-[var(--cool-primary)]/50'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-[var(--cool-primary)]/15 text-[var(--cool-primary)] flex items-center justify-center">
                            <Icon size={20} />
                          </div>
                          <div>
                            <div className="text-sm font-black text-[var(--cool-text)]">{pm.title}</div>
                            <div className="text-xs text-[var(--cool-muted)]">{pm.desc}</div>
                          </div>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${isSelected ? 'border-[var(--cool-primary)] bg-[var(--cool-primary)] text-[#042A3A]' : 'border-[var(--cool-border)]'}`}>
                          {isSelected && <Check size={13} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Summary */}
            <div className="lg:col-span-4">
              <div className="glass-card p-6 sm:p-7 space-y-5 sticky top-24">
                <h3 className="text-sm font-black uppercase tracking-wider text-[var(--cool-muted)]">
                  Order Breakdown
                </h3>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cart.map(({ product, quantity }) => (
                    <div key={product.id} className="flex items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-[var(--cool-text)]">{product.model}</div>
                        <div className="text-[var(--cool-muted)]">Qty: {quantity}</div>
                      </div>
                      <div className="font-black text-[var(--cool-text)]">
                        {formatINR(product.price * quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[var(--cool-border)] space-y-2 text-sm">
                  <div className="flex justify-between text-[var(--cool-text)]">
                    <span>Subtotal</span>
                    <span className="font-bold">{formatINR(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--cool-text)]">
                    <span>GST (18%)</span>
                    <span className="font-bold">{formatINR(cartTax)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-500">
                    <span>Shipping</span>
                    <span className="font-bold">FREE</span>
                  </div>
                  <div className="pt-3 border-t border-[var(--cool-border)] flex justify-between text-lg font-black text-[var(--cool-text)]">
                    <span>Total</span>
                    <span className="text-[var(--cool-primary)]">{formatINR(cartTotal)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || cart.length === 0}
                  className="cool-button cool-button-primary w-full py-4 text-sm font-black flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    'Authorizing Order...'
                  ) : (
                    <>
                      <Lock size={16} /> Place Order ({formatINR(cartTotal)})
                    </>
                  )}
                </button>

                <div className="text-center text-[11px] text-[var(--cool-muted)]">
                  By placing your order, you agree to CoolCycle Terms &amp; Conditions.
                </div>
              </div>
            </div>
          </div>
        </form>

        <Footer />
      </div>
    </main>
  );
}
