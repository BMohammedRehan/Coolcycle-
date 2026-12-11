'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  Check,
  ChevronRight,
  Gauge,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Star,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import { products, formatINR } from '@/lib/data/products';
import { useApp } from '@/lib/context/AppContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const product = products.find((p) => p.id === id || p.slug === id);

  const { addToCart, cartCount } = useApp();
  const [added, setAdded] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'specs' | 'reviews' | 'installation'>('specs');

  if (!product) {
    notFound();
  }

  const handleAdd = () => {
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <main className="landing-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-16">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs font-bold text-[var(--cool-muted)] mb-8">
          <Link href="/" className="hover:text-[var(--cool-text)]">Home</Link>
          <ChevronRight size={14} />
          <Link href="/shop" className="hover:text-[var(--cool-text)]">Shop</Link>
          <ChevronRight size={14} />
          <span className="text-[var(--cool-text)]">{product.model}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Left Column: Product Showcase Visual */}
          <div className="lg:col-span-6">
            <div className="glass-card p-8">
              <div className={`product-art product-art-${product.tone} h-[380px] sm:h-[460px] rounded-3xl relative overflow-hidden flex items-center justify-center`}>
                <div className="product-art-ring" />
                <div className="product-unit w-[82%]">
                  <div className="product-vent" />
                </div>
                <div className="product-air product-air-a" />
                <div className="product-air product-air-b" />

                <div className="absolute top-4 left-4 z-10 flex gap-2">
                  <span className="rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-md px-3.5 py-1.5 text-xs font-black text-[var(--cool-text)]">
                    {product.badge}
                  </span>
                  <span className="rounded-full bg-[var(--cool-primary)]/20 backdrop-blur-md px-3.5 py-1.5 text-xs font-black text-[var(--cool-primary)]">
                    {product.stars} Star Rated
                  </span>
                </div>
              </div>

              {/* Feature Highlights Grid */}
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] text-center">
                  <Truck size={18} className="mx-auto text-[var(--cool-primary)] mb-1" />
                  <div className="text-xs font-bold text-[var(--cool-text)]">Free Delivery</div>
                  <div className="text-[10px] text-[var(--cool-muted)]">Within 48 Hours</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] text-center">
                  <Wrench size={18} className="mx-auto text-[var(--cool-primary)] mb-1" />
                  <div className="text-xs font-bold text-[var(--cool-text)]">Setup Ready</div>
                  <div className="text-[10px] text-[var(--cool-muted)]">Pro Install Option</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] text-center">
                  <ShieldCheck size={18} className="mx-auto text-[var(--cool-primary)] mb-1" />
                  <div className="text-xs font-bold text-[var(--cool-text)]">Warranty</div>
                  <div className="text-[10px] text-[var(--cool-muted)]">{product.warranty}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Product Details & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="eyebrow flex items-center gap-2">
                <Snowflake size={15} /> {product.brand} · {product.type}
              </div>
              <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[var(--cool-text)]">
                {product.model}
              </h1>

              <div className="mt-3 flex items-center gap-4 text-sm font-bold">
                <span className="flex items-center gap-1.5 text-[var(--cool-accent)]">
                  <Star size={16} fill="currentColor" /> {product.rating}
                </span>
                <span className="text-[var(--cool-muted)]">({product.reviews} verified reviews)</span>
                <span className="text-emerald-500 flex items-center gap-1">
                  <BadgeCheck size={16} /> In Stock
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div className="glass-card p-6">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-black text-[var(--cool-text)]">
                  {formatINR(product.price)}
                </span>
                <del className="text-sm font-semibold text-[var(--cool-muted)]">
                  {formatINR(product.originalPrice)}
                </del>
                <span className="text-xs font-black text-[var(--cool-primary)] bg-[var(--cool-primary)]/10 px-2.5 py-1 rounded-full">
                  {product.discount}% OFF
                </span>
              </div>
              <p className="mt-2 text-xs text-[var(--cool-muted)]">
                Inclusive of all taxes. Easy EMI options available from ₹3,332/month.
              </p>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAdd}
                  className="cool-button cool-button-primary flex-1 py-3.5 text-sm font-black flex items-center justify-center gap-2"
                >
                  {added ? (
                    <>
                      <Check size={18} /> Added to Cart!
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={18} /> Add to Cart
                    </>
                  )}
                </motion.button>

                <Link
                  href="/cart"
                  className="cool-button cool-button-secondary py-3.5 text-sm font-black flex items-center justify-center gap-2"
                >
                  Go to Cart ({cartCount})
                </Link>
              </div>

              {/* Book installation shortcut */}
              <div className="mt-4 pt-4 border-t border-[var(--cool-border)] flex items-center justify-between text-xs">
                <span className="text-[var(--cool-muted)]">Need professional installation?</span>
                <Link
                  href="/services"
                  className="text-[var(--cool-primary)] font-black hover:underline flex items-center gap-1"
                >
                  Book Installation <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Description */}
            <div className="glass-card p-6">
              <h3 className="text-sm font-black uppercase tracking-wider text-[var(--cool-muted)] mb-2">
                Overview
              </h3>
              <p className="text-sm leading-relaxed text-[var(--cool-text)]">
                {product.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-[var(--cool-muted)]">
                <span className="px-3 py-1.5 rounded-xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)]">
                  Best For: {product.bestFor}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)]">
                  Refrigerant: {product.refrigerant}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)]">
                  Compressor: {product.inverter ? 'Twin Rotary Inverter' : 'Fixed Speed'}
                </span>
              </div>
            </div>

            {/* CoolBrain Guidance Pill */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[var(--cool-primary)]/15 to-transparent border border-[var(--cool-primary)]/25 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--cool-primary)] text-[#042A3A] flex items-center justify-center font-black">
                  <BrainCircuit size={20} />
                </div>
                <div>
                  <div className="text-xs font-black text-[var(--cool-text)]">CoolBrain Compatibility Check</div>
                  <div className="text-[11px] text-[var(--cool-muted)]">Recommended for rooms up to {product.bestFor}</div>
                </div>
              </div>
              <Link href="/coolbrain" className="cool-button cool-button-primary text-xs py-2 px-3 whitespace-nowrap">
                Ask CoolBrain <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Tabbed Section: Specs, Reviews, Installation */}
        <div className="mt-14 glass-card p-6 sm:p-8">
          <div className="flex gap-4 border-b border-[var(--cool-border)] pb-4">
            <button
              type="button"
              className={`text-sm font-black pb-2 border-b-2 transition-colors ${selectedTab === 'specs' ? 'border-[var(--cool-primary)] text-[var(--cool-primary)]' : 'border-transparent text-[var(--cool-muted)] hover:text-[var(--cool-text)]'}`}
              onClick={() => setSelectedTab('specs')}
            >
              Technical Specifications
            </button>
            <button
              type="button"
              className={`text-sm font-black pb-2 border-b-2 transition-colors ${selectedTab === 'reviews' ? 'border-[var(--cool-primary)] text-[var(--cool-primary)]' : 'border-transparent text-[var(--cool-muted)] hover:text-[var(--cool-text)]'}`}
              onClick={() => setSelectedTab('reviews')}
            >
              Customer Reviews ({product.reviews})
            </button>
            <button
              type="button"
              className={`text-sm font-black pb-2 border-b-2 transition-colors ${selectedTab === 'installation' ? 'border-[var(--cool-primary)] text-[var(--cool-primary)]' : 'border-transparent text-[var(--cool-muted)] hover:text-[var(--cool-text)]'}`}
              onClick={() => setSelectedTab('installation')}
            >
              Installation &amp; Warranty
            </button>
          </div>

          <div className="mt-6">
            {selectedTab === 'specs' && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { label: 'Cooling Capacity', value: product.capacity },
                  { label: 'Energy Star Rating', value: `${product.stars} Star ISEER` },
                  { label: 'Inverter Technology', value: product.inverter ? 'Yes (Variable Speed)' : 'No' },
                  { label: 'Refrigerant Gas', value: product.refrigerant },
                  { label: 'Recommended Room Size', value: product.bestFor },
                  { label: 'Condenser Coil', value: '100% Grooved Copper' },
                  { label: 'Noise Level (Indoor)', value: '22 dB (Whisper Quiet)' },
                  { label: 'Annual Electricity Est.', value: '540 kWh / year' },
                  { label: 'Warranty Coverage', value: product.warranty },
                ].map((spec) => (
                  <div key={spec.label} className="p-3.5 rounded-xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)]">
                    <div className="text-[11px] font-bold text-[var(--cool-muted)] uppercase tracking-wider">{spec.label}</div>
                    <div className="mt-1 text-sm font-black text-[var(--cool-text)]">{spec.value}</div>
                  </div>
                ))}
              </div>
            )}

            {selectedTab === 'reviews' && (
              <div className="space-y-4">
                {[
                  { name: 'Amitabh S.', rating: 5, date: '1 week ago', comment: 'Cools my master bedroom down in less than 7 minutes. Power bill dropped significantly compared to my 7-year-old non-inverter unit.' },
                  { name: 'Pooja R.', rating: 5, date: '2 weeks ago', comment: 'Ordered through CoolCycle with installation package. Technician arrived right on time and setup was totally hassle-free.' },
                  { name: 'Gaurav M.', rating: 4, date: '1 month ago', comment: 'Very quiet operation and clean design. CoolBrain recommendation was spot-on for our top-floor apartment.' },
                ].map((review) => (
                  <div key={review.name} className="p-4 rounded-xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)]">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-sm text-[var(--cool-text)]">{review.name}</div>
                      <div className="text-xs text-[var(--cool-muted)]">{review.date}</div>
                    </div>
                    <div className="mt-1 flex text-[var(--cool-accent)]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} size={14} fill="currentColor" />
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-[var(--cool-muted)] leading-relaxed">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {selectedTab === 'installation' && (
              <div className="space-y-4 text-sm text-[var(--cool-muted)]">
                <p>
                  CoolCycle certified technicians ensure proper vacuuming of copper tubing, nitrogen leak detection, and precision bracket wall mounting.
                </p>
                <div className="p-4 rounded-2xl bg-[var(--cool-primary)]/10 border border-[var(--cool-primary)]/20 text-[var(--cool-text)]">
                  <div className="font-black text-sm">30-Day CoolCycle Service Guarantee</div>
                  <p className="text-xs mt-1 text-[var(--cool-muted)]">
                    Every installation booked through CoolCycle comes with 30-day workmanship warranty and zero service fees for follow-up calibration.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Back Link */}
        <div className="mt-8">
          <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--cool-primary)] hover:underline">
            <ArrowLeft size={16} /> Back to Shop
          </Link>
        </div>

        <Footer />
      </div>
    </main>
  );
}
