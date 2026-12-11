'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  FileCheck,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Repeat,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  User,
  Wrench,
  Zap,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/data/products';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function MarketplaceListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { getListingById, addNotification } = useApp();
  const listing = getListingById(id);

  const [offerSubmitted, setOfferSubmitted] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');

  if (!listing) {
    notFound();
  }

  const handleMakeOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerAmount) return;
    setOfferSubmitted(true);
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
          <Link href="/marketplace" className="hover:text-[var(--cool-text)]">Used Marketplace</Link>
          <ChevronRight size={14} />
          <span className="text-[var(--cool-text)]">{listing.model}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Left Visual & Inspection Report */}
          <div className="lg:col-span-6 space-y-6">
            <div className="glass-card p-8">
              <div className={`product-art product-art-${listing.tone} h-[340px] sm:h-[400px] rounded-3xl relative overflow-hidden flex items-center justify-center`}>
                <div className="product-art-ring" />
                <div className="product-unit w-[80%]">
                  <div className="product-vent" />
                </div>

                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="rounded-full bg-black/60 backdrop-blur-md px-3 py-1.5 text-xs font-black text-white">
                    {listing.condition}
                  </span>
                  <span className="rounded-full bg-emerald-500/20 backdrop-blur-md px-3 py-1.5 text-xs font-black text-emerald-400 border border-emerald-500/30">
                    {listing.healthScore}% Verified Health
                  </span>
                </div>
              </div>

              {/* Certified Inspection Checklist */}
              <div className="mt-6 p-5 rounded-2xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)] flex items-center gap-1.5">
                    <FileCheck size={16} className="text-[var(--cool-primary)]" /> 24-Point AC Health Certificate
                  </div>
                  <span className="text-[10px] font-bold text-[var(--cool-muted)]">Inspected {listing.inspectedDate}</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs">
                  <div className="flex items-center gap-2 text-emerald-500 font-bold">
                    <CheckCircle2 size={14} /> Compressor Test: Passed
                  </div>
                  <div className="flex items-center gap-2 text-emerald-500 font-bold">
                    <CheckCircle2 size={14} /> Gas Pressure: 140 PSI (Optimal)
                  </div>
                  <div className="flex items-center gap-2 text-emerald-500 font-bold">
                    <CheckCircle2 size={14} /> Blower Bearing: Silent
                  </div>
                  <div className="flex items-center gap-2 text-emerald-500 font-bold">
                    <CheckCircle2 size={14} /> Copper Coil: Zero Leaks
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Product Summary & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="eyebrow flex items-center gap-1.5">
                <Repeat size={15} /> Pre-Owned · {listing.capacity} {listing.type}
              </div>
              <h1 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-[var(--cool-text)]">
                {listing.brand} {listing.model}
              </h1>

              <div className="mt-3 flex items-center gap-4 text-xs font-bold text-[var(--cool-muted)]">
                <span className="flex items-center gap-1 text-[var(--cool-text)]">
                  <MapPin size={14} className="text-[var(--cool-primary)]" /> {listing.location}
                </span>
                <span>•</span>
                <span>Used for {listing.ageYears} Years</span>
                <span>•</span>
                <span className="text-emerald-500 font-black">
                  {listing.warrantyDays}-Day CoolCycle Guarantee
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-black text-[var(--cool-text)]">
                  {formatINR(listing.price)}
                </span>
                <del className="text-sm font-semibold text-[var(--cool-muted)]">
                  Original MRP: {formatINR(listing.originalPrice)}
                </del>
                <span className="text-xs font-black text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                  Save {Math.round(((listing.originalPrice - listing.price) / listing.originalPrice) * 100)}%
                </span>
              </div>

              {/* Direct Seller Contact Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href={`tel:${listing.sellerPhone}`}
                  className="cool-button cool-button-primary flex-1 py-3.5 text-sm font-black flex items-center justify-center gap-2"
                >
                  <Phone size={16} /> Call Seller ({listing.sellerName})
                </a>
                <button
                  type="button"
                  onClick={() => addNotification({ title: 'Encrypted Chat', message: `Starting encrypted chat with ${listing.sellerName}...`, type: 'system', link: '#' })}
                  className="cool-button cool-button-secondary py-3.5 px-5 text-sm font-black flex items-center justify-center gap-2"
                >
                  <MessageCircle size={16} /> Chat
                </button>
              </div>

              {/* Make an Offer Form */}
              <div className="pt-4 border-t border-[var(--cool-border)]">
                {!offerSubmitted ? (
                  <form onSubmit={handleMakeOffer} className="space-y-3">
                    <div className="text-xs font-bold text-[var(--cool-muted)]">
                      Want to negotiate? Send a formal counter-offer:
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Enter offer (e.g. ₹20,000)"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--cool-border)] bg-[var(--cool-surface-strong)] text-sm font-bold text-[var(--cool-text)] outline-none focus:border-[var(--cool-primary)]"
                      />
                      <button
                        type="submit"
                        className="cool-button cool-button-secondary text-xs font-black py-2.5 px-4"
                      >
                        Submit Offer
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 size={16} /> Offer of ₹{Number(offerAmount).toLocaleString('en-IN')} submitted! The seller will review and respond via SMS.
                  </div>
                )}
              </div>
            </div>

            {/* Description & Included Features */}
            <div className="glass-card p-6 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)]">
                Seller&apos;s Description
              </h3>
              <p className="text-sm leading-relaxed text-[var(--cool-text)]">
                {listing.description}
              </p>

              <div className="pt-3 border-t border-[var(--cool-border)]">
                <div className="text-xs font-black text-[var(--cool-muted)] mb-2.5">
                  Package Inclusions:
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[var(--cool-text)]">
                  {listing.features.map((f) => (
                    <div key={f} className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-[var(--cool-primary)]" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Need Installation? */}
            <div className="p-4 rounded-2xl bg-[var(--cool-primary)]/10 border border-[var(--cool-primary)]/25 flex items-center justify-between gap-4">
              <div className="text-xs text-[var(--cool-text)] font-bold">
                Need uninstall &amp; re-fit at your home?
              </div>
              <Link href="/services" className="cool-button cool-button-primary text-xs py-2 px-3 whitespace-nowrap">
                Book Installation <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <Link href="/marketplace" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--cool-primary)] hover:underline">
            <ArrowLeft size={16} /> Back to Used Marketplace
          </Link>
        </div>

        <Footer />
      </div>
    </main>
  );
}
