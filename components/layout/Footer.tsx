'use client';

import React from 'react';
import Link from 'next/link';
import { Snowflake, ShieldCheck, Sparkles, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-28 border-t border-[var(--cool-border)] pt-14 pb-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5 pb-12 border-b border-[var(--cool-border)]">
          {/* Brand block */}
          <div className="lg:col-span-2">
            <Link href="/" className="brand-lockup">
              <span className="brand-mark">
                <Snowflake size={20} />
              </span>
              <span>
                <strong className="text-lg">CoolCycle</strong>
                <small>Buy. Service. Resell.</small>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-[var(--cool-muted)] leading-relaxed">
              The end-to-end intelligent cooling ecosystem. Curated new ACs, certified repair &amp; maintenance, and a trusted circular marketplace for pre-owned units.
            </p>
            <div className="mt-5 flex items-center gap-4 text-xs font-bold text-[var(--cool-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-[var(--cool-primary)]" /> Verified Technicians
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles size={16} className="text-[var(--cool-primary)]" /> CoolBrain Powered
              </span>
            </div>
          </div>

          {/* Cooling Solutions */}
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)] mb-4">
              Explore
            </div>
            <ul className="space-y-2.5 text-sm font-semibold text-[var(--cool-muted)]">
              <li>
                <Link href="/shop" className="hover:text-[var(--cool-text)] transition-colors">
                  Shop New ACs
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-[var(--cool-text)] transition-colors">
                  Book a Service
                </Link>
              </li>
              <li>
                <Link href="/marketplace" className="hover:text-[var(--cool-text)] transition-colors">
                  Used AC Marketplace
                </Link>
              </li>
              <li>
                <Link href="/marketplace/sell" className="hover:text-[var(--cool-text)] transition-colors">
                  Sell Your Used AC
                </Link>
              </li>
              <li>
                <Link href="/coolbrain" className="hover:text-[var(--cool-text)] transition-colors">
                  CoolBrain AI Assistant
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Portal */}
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)] mb-4">
              My Account
            </div>
            <ul className="space-y-2.5 text-sm font-semibold text-[var(--cool-muted)]">
              <li>
                <Link href="/account" className="hover:text-[var(--cool-text)] transition-colors">
                  Profile &amp; Settings
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-[var(--cool-text)] transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link href="/services/history" className="hover:text-[var(--cool-text)] transition-colors">
                  Service History
                </Link>
              </li>
              <li>
                <Link href="/rewards" className="hover:text-[var(--cool-text)] transition-colors">
                  CoolPoints &amp; Rewards
                </Link>
              </li>
              <li>
                <Link href="/notifications" className="hover:text-[var(--cool-text)] transition-colors">
                  Notifications
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[var(--cool-text)] transition-colors">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Operations & System */}
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-[var(--cool-muted)] mb-4">
              Platform
            </div>
            <ul className="space-y-2.5 text-sm font-semibold text-[var(--cool-muted)]">
              <li>
                <Link href="/mission-control" className="hover:text-[var(--cool-text)] transition-colors flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Mission Control
                </Link>
              </li>
              <li>
                <Link href="/#why" className="hover:text-[var(--cool-text)] transition-colors">
                  Why CoolCycle
                </Link>
              </li>
              <li>
                <Link href="/#finder" className="hover:text-[var(--cool-text)] transition-colors">
                  AC Recommendation Finder
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-[var(--cool-muted)]">
          <div>
            © {new Date().getFullYear()} CoolCycle Technologies Inc. All rights reserved.
          </div>
          <div className="flex items-center gap-2">
            <span>Built with</span>
            <Heart size={13} className="text-[var(--cool-primary)] fill-current" />
            <span>CoolGlass Premium Architecture</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
