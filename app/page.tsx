'use client';

import React from 'react';
import Link from 'next/link';
import { motion, type Variants } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  Clock3,
  Droplets,
  Gift,
  MessageCircle,
  Repeat,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CoolBrainFinder } from '@/components/home/CoolBrainFinder';
import { ProductShowcase } from '@/components/home/ProductShowcase';
import { AnimatedNumber } from '@/components/home/AnimatedNumber';

const reveal: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export default function HomePage() {
  return (
    <main className="landing-page">
      <div className="ambient-grid" />

      {/* Primary Navigation Hub */}
      <Navbar />

      <div id="top" className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Hero Section */}
        <section className="hero-section">
          <motion.div initial="hidden" animate="show" variants={reveal} className="hero-copy">
            <div className="eyebrow">
              <Sparkles size={15} /> One Intelligent Cooling Ecosystem
            </div>
            <h1>
              Cooler decisions.<br />
              <span>Smarter living.</span>
            </h1>
            <p>
              Buy the right AC. Book trusted service. Give your old AC another life.
              One cooling ecosystem, powered by real expertise and CoolBrain AI.
            </p>
            <div className="hero-actions">
              <Link className="cool-button cool-button-primary" href="/shop">
                Explore ACs <ArrowRight size={17} />
              </Link>
              <Link className="cool-button cool-button-secondary" href="/services">
                Book a Service
              </Link>
              <a className="cool-button cool-button-secondary" href="#finder">
                Find My AC
              </a>
            </div>
            <div className="trust-row">
              <span>
                <BadgeCheck size={16} /> Expert-backed picks
              </span>
              <span>
                <Zap size={16} /> 45-min rapid service dispatch
              </span>
              <span>
                <BrainCircuit size={16} /> CoolBrain AI sizing
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.12 }}
            className="hero-visual"
          >
            <div className="hero-canvas glass-card">
              <div className="hero-canvas-top">
                <span className="live-pill">
                  <span /> Cooling intelligence online
                </span>
                <span className="hero-canvas-code">COOLCYCLE PRO</span>
              </div>
              <div className="hero-ac-stage">
                <div className="hero-air-ring cool-air-ring-1" />
                <div className="hero-air-ring cool-air-ring-2" />
                <div className="hero-air-ring cool-air-ring-3" />
                <div className="hero-ac-unit">
                  <div className="hero-ac-screen">22°</div>
                  <div className="hero-ac-vent" />
                </div>
                <motion.div className="floating-chip chip-top">
                  <Snowflake size={15} /> 5-Star Inverter
                </motion.div>
                <motion.div className="floating-chip chip-bottom">
                  <BrainCircuit size={15} /> AI Selected
                </motion.div>
              </div>
              <div className="hero-canvas-bottom">
                <div>
                  <span>Comfort score</span>
                  <strong>98%</strong>
                </div>
                <div>
                  <span>Energy class</span>
                  <strong>A++</strong>
                </div>
                <div>
                  <span>Service ready</span>
                  <strong>✓ Verified</strong>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Stats Strip */}
        <section className="stats-strip glass-card">
          <div>
            <strong>
              <AnimatedNumber value={500} suffix="+" />
            </strong>
            <span>Verified AC installations</span>
          </div>
          <div>
            <strong>
              <AnimatedNumber value={4} suffix=".9/5" />
            </strong>
            <span>Average customer rating</span>
          </div>
          <div>
            <strong>
              <AnimatedNumber value={98} suffix="%" />
            </strong>
            <span>On-time technician target</span>
          </div>
          <div>
            <strong>
              <AnimatedNumber value={24} suffix="/7" />
            </strong>
            <span>CoolBrain AI diagnosis</span>
          </div>
        </section>

        {/* CoolBrain Finder Section */}
        <section id="finder" className="section-shell">
          <div className="section-heading centered">
            <div className="eyebrow">
              <BrainCircuit size={15} /> CoolBrain AI Finder
            </div>
            <h2>Your AC search, reduced to four questions.</h2>
            <p>
              Make the hard part easy. CoolBrain converts your room dimensions, sun exposure, and usage pattern into an explainable recommendation.
            </p>
          </div>
          <CoolBrainFinder />
        </section>

        {/* Shop Preview Section */}
        <section id="shop" className="section-shell">
          <div className="section-heading split-heading">
            <div>
              <div className="eyebrow">
                <Snowflake size={15} /> Curated Catalog
              </div>
              <h2>Curated cooling, not endless scrolling.</h2>
            </div>
            <Link className="text-link" href="/shop">
              View all ACs <ArrowRight size={16} />
            </Link>
          </div>
          <ProductShowcase />
        </section>

        {/* Services Preview Section */}
        <section id="services" className="section-shell">
          <div className="section-heading centered">
            <div className="eyebrow">
              <Wrench size={15} /> Professional AC Services
            </div>
            <h2>From “something feels wrong” to “it’s fixed.”</h2>
            <p>
              Choose your service, select a verified technician, pick a time slot, and track real-time dispatch with transparent pricing.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Installation', copy: 'Precision bracket mounting, copper piping, vacuum & leak testing.', price: 'From ₹999', icon: Wrench, number: '01' },
              { title: 'Maintenance', copy: 'High-pressure foam jet wash, antibacterial coil disinfection & check.', price: 'From ₹699', icon: Sparkles, number: '02' },
              { title: 'Repair', copy: 'Full diagnosis for abnormal sounds, water leaks, power trips & PCB errors.', price: 'From ₹499', icon: ShieldCheck, number: '03' },
              { title: 'Gas Refill', copy: 'R32 & R410A refrigerant recharge with nitrogen pressure balancing.', price: 'From ₹1,299', icon: Droplets, number: '04' },
            ].map((svc) => {
              const IconComp = svc.icon;
              return (
                <motion.div
                  key={svc.title}
                  className="service-card glass-card relative flex flex-col justify-between"
                  whileHover={{ y: -5 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                >
                  <div>
                    <div className="service-number">{svc.number}</div>
                    <div className="service-icon">
                      <IconComp size={20} />
                    </div>
                    <h3>{svc.title}</h3>
                    <p className="mt-2 text-sm text-[var(--cool-muted)]">{svc.copy}</p>
                  </div>
                  <div className="service-footer mt-6 flex items-center justify-between pt-4 border-t border-[var(--cool-border)]">
                    <span className="font-black text-[var(--cool-primary)]">{svc.price}</span>
                    <Link
                      href="/services"
                      className="inline-flex items-center gap-1.5 text-xs font-black text-[var(--cool-text)] hover:text-[var(--cool-primary)] transition-colors"
                    >
                      Book Service <ArrowRight size={15} />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Used AC Marketplace Preview */}
        <section id="marketplace" className="section-shell marketplace-section">
          <div className="marketplace-panel glass-card">
            <div>
              <div className="eyebrow">
                <Repeat size={15} /> Circular Cooling Marketplace
              </div>
              <h2>Your old AC still has a future.</h2>
              <p>
                Browse certified pre-owned ACs backed by 24-point technician inspections, or sell your existing unit with instant fair-value appraisal.
              </p>
            </div>
            <div className="marketplace-actions">
              <Link className="cool-button cool-button-primary" href="/marketplace/sell">
                Sell Your AC <ArrowRight size={17} />
              </Link>
              <Link className="cool-button cool-button-secondary" href="/marketplace">
                Browse Used ACs
              </Link>
            </div>
          </div>
        </section>

        {/* Why CoolCycle */}
        <section id="why" className="section-shell why-section">
          <div className="section-heading centered">
            <div className="eyebrow">
              <BadgeCheck size={15} /> The CoolCycle Difference
            </div>
            <h2>One platform. Zero cooling headaches.</h2>
          </div>
          <div className="why-grid">
            <article className="glass-card p-6">
              <div className="why-icon">
                <BadgeCheck size={19} />
              </div>
              <h3 className="mt-4 text-xl font-bold">Expert-backed</h3>
              <p className="mt-2 text-sm text-[var(--cool-muted)] leading-relaxed">
                Recommendations and service processes are shaped around certified HVAC engineers, not generic marketplace algorithms.
              </p>
            </article>
            <article className="glass-card p-6">
              <div className="why-icon">
                <MessageCircle size={19} />
              </div>
              <h3 className="mt-4 text-xl font-bold">Human when it matters</h3>
              <p className="mt-2 text-sm text-[var(--cool-muted)] leading-relaxed">
                Direct technician calling, transparent live tracking, verified customer reviews, and clear upfront pricing without hidden charges.
              </p>
            </article>
            <article className="glass-card p-6">
              <div className="why-icon">
                <Clock3 size={19} />
              </div>
              <h3 className="mt-4 text-xl font-bold">Designed for busy people</h3>
              <p className="mt-2 text-sm text-[var(--cool-muted)] leading-relaxed">
                60-second bookings, smart defaults, instant status notifications, and a full lifecycle record for every AC in your home.
              </p>
            </article>
          </div>
        </section>

        {/* CoolBrain Assistant Strip */}
        <section className="section-shell">
          <div className="glass-card p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 bg-gradient-to-r from-[var(--cool-surface)] to-[var(--cool-primary)]/10">
            <div className="max-w-xl">
              <div className="eyebrow">
                <BrainCircuit size={15} /> CoolBrain AI Intelligence
              </div>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Have questions or need error troubleshooting?
              </h2>
              <p className="mt-3 text-sm text-[var(--cool-muted)] leading-relaxed">
                CoolBrain can calculate energy consumption bills, decode flashing error codes (E1, E6, F3), and guide your room sizing.
              </p>
            </div>
            <Link className="cool-button cool-button-primary whitespace-nowrap" href="/coolbrain">
              Talk to CoolBrain <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Rewards Preview */}
        <section className="section-shell">
          <div className="glass-card p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-[var(--cool-primary)]/15 flex items-center justify-center text-[var(--cool-primary)] flex-shrink-0">
                <Gift size={28} />
              </div>
              <div>
                <div className="eyebrow">CoolPoints &amp; Gamification</div>
                <h3 className="text-2xl font-black">Earn rewards on every service and purchase.</h3>
                <p className="text-sm text-[var(--cool-muted)] mt-1">
                  Redeem points for discounts on AC maintenance, filter replacements, and priority bookings.
                </p>
              </div>
            </div>
            <Link href="/rewards" className="cool-button cool-button-secondary whitespace-nowrap">
              View Rewards Hub <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* Final CTA */}
        <section className="final-cta-section glass-card">
          <div>
            <div className="eyebrow">
              <Snowflake size={15} /> Join the CoolCycle Experience
            </div>
            <h2>Let’s make your next cooling decision the easiest one.</h2>
            <p>Start with an intelligent AC recommendation, fast service booking, or used-market listing.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="cool-button cool-button-primary" href="/shop">
              Explore ACs <ArrowRight size={17} />
            </Link>
            <Link className="cool-button cool-button-secondary" href="/services">
              Book Service
            </Link>
            <Link className="cool-button cool-button-secondary" href="/marketplace/sell">
              Sell Used AC
            </Link>
          </div>
        </section>

        {/* Footer */}
        <Footer />
      </div>
    </main>
  );
}
