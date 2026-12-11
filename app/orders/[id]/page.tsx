'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/data/products';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { getOrderById, addNotification } = useApp();
  const order = getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <main className="landing-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-16">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--cool-muted)] hover:text-[var(--cool-text)] mb-6"
        >
          <ArrowLeft size={14} /> Back to All Orders
        </Link>

        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="eyebrow flex items-center gap-1.5">
              <Package size={15} /> Order Details &amp; Live Tracking
            </div>
            <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-[var(--cool-text)]">
              Order #{order.orderNumber}
            </h1>
            <div className="mt-1 text-xs text-[var(--cool-muted)]">
              Placed on {order.date} · Payment: {order.paymentMethod}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => addNotification({ title: 'Invoice Download', message: `Downloading Tax Invoice for ${order.orderNumber}...`, type: 'system', link: '#' })}
              className="cool-button cool-button-secondary text-xs py-2.5 px-4 flex items-center gap-1.5"
            >
              <Download size={14} /> Download Invoice
            </button>
            <Link
              href="/services"
              className="cool-button cool-button-primary text-xs py-2.5 px-4 flex items-center gap-1.5"
            >
              <Wrench size={14} /> Book AC Service
            </Link>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Tracking Timeline */}
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-card p-6 sm:p-7">
              <h3 className="text-sm font-black uppercase tracking-wider text-[var(--cool-muted)] mb-6 flex items-center justify-between">
                <span>Shipment Status</span>
                <span className="text-xs px-3 py-1 rounded-full bg-[var(--cool-primary)]/15 text-[var(--cool-primary)] font-black">
                  {order.status}
                </span>
              </h3>

              {/* Step progression */}
              <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--cool-border)]">
                {order.trackingSteps.map((step, idx) => (
                  <div key={idx} className="relative flex items-start gap-4">
                    <div
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        step.completed
                          ? 'border-[var(--cool-primary)] bg-[var(--cool-primary)] text-[#042A3A]'
                          : 'border-[var(--cool-border)] bg-[var(--cool-background)] text-transparent'
                      }`}
                    >
                      {step.completed && <CheckCircle2 size={12} />}
                    </div>

                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className={`text-sm font-black ${step.completed ? 'text-[var(--cool-text)]' : 'text-[var(--cool-muted)]'}`}>
                          {step.title}
                        </span>
                        <span className="text-[11px] text-[var(--cool-muted)] font-semibold">
                          {step.date}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--cool-muted)] mt-0.5">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-[var(--cool-border)] flex items-center justify-between text-xs text-[var(--cool-muted)]">
                <span className="flex items-center gap-1.5">
                  <Truck size={15} className="text-[var(--cool-primary)]" />
                  Estimated Delivery: <strong className="text-[var(--cool-text)]">{order.estimatedDelivery}</strong>
                </span>
              </div>
            </div>

            {/* Ordered Items */}
            <div className="glass-card p-6 sm:p-7 space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-[var(--cool-muted)] mb-4">
                Items in this Shipment
              </h3>

              <div className="divide-y divide-[var(--cool-border)]">
                {order.items.map(({ product, quantity }) => (
                  <div key={product.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] flex items-center justify-center text-[10px] font-bold text-[var(--cool-primary)] flex-shrink-0`}>
                        {product.capacity}
                      </div>
                      <div>
                        <Link
                          href={`/shop/${product.id}`}
                          className="text-sm font-black text-[var(--cool-text)] hover:text-[var(--cool-primary)] transition-colors"
                        >
                          {product.brand} {product.model}
                        </Link>
                        <div className="text-xs text-[var(--cool-muted)] mt-0.5">
                          {product.type} · {product.stars} Star · {product.warranty}
                        </div>
                        <div className="text-xs text-[var(--cool-muted)] mt-0.5">
                          Qty: {quantity} × {formatINR(product.price)}
                        </div>
                      </div>
                    </div>

                    <div className="font-black text-sm text-[var(--cool-text)]">
                      {formatINR(product.price * quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Details Column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Delivery Address */}
            <div className="glass-card p-6 sm:p-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--cool-muted)]">
                <MapPin size={15} className="text-[var(--cool-primary)]" /> Delivery Destination
              </div>
              <div className="pt-2 text-sm font-bold text-[var(--cool-text)]">
                {order.customer.name}
              </div>
              <div className="text-xs text-[var(--cool-muted)] leading-relaxed">
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city} - {order.shippingAddress.pincode}
                {order.shippingAddress.landmark && (
                  <div className="mt-1 text-[var(--cool-primary)]">
                    Landmark: {order.shippingAddress.landmark}
                  </div>
                )}
              </div>
              <div className="pt-2 text-xs text-[var(--cool-muted)]">
                Phone: <strong className="text-[var(--cool-text)]">{order.customer.phone}</strong>
              </div>
            </div>

            {/* Payment & Charges */}
            <div className="glass-card p-6 sm:p-7 space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)] mb-3">
                Payment Summary
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-[var(--cool-text)]">
                  <span>Items Subtotal</span>
                  <span className="font-bold">{formatINR(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[var(--cool-text)]">
                  <span>GST (18% Included)</span>
                  <span className="font-bold">{formatINR(order.tax)}</span>
                </div>
                <div className="flex justify-between text-emerald-500">
                  <span>Shipping &amp; Handling</span>
                  <span className="font-bold">FREE</span>
                </div>
                <div className="pt-3 border-t border-[var(--cool-border)] flex justify-between text-base font-black text-[var(--cool-text)]">
                  <span>Total Paid</span>
                  <span className="text-[var(--cool-primary)]">{formatINR(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Support & Warranty */}
            <div className="p-5 rounded-2xl bg-[var(--cool-primary)]/10 border border-[var(--cool-primary)]/20 space-y-3">
              <div className="flex items-center gap-2 font-black text-sm text-[var(--cool-text)]">
                <ShieldCheck size={18} className="text-[var(--cool-primary)]" />
                CoolCycle Assurance
              </div>
              <p className="text-xs text-[var(--cool-muted)] leading-relaxed">
                Need to reschedule delivery or add installation? Our customer support is available 24/7.
              </p>
              <div className="pt-1 flex gap-3 text-xs">
                <a href="tel:+919845011223" className="text-[var(--cool-primary)] font-black hover:underline flex items-center gap-1">
                  <Phone size={13} /> Call Support
                </a>
                <span className="text-[var(--cool-muted)]">•</span>
                <Link href="/services" className="text-[var(--cool-primary)] font-black hover:underline">
                  Book Technician
                </Link>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </main>
  );
}
