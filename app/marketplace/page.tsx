'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Filter,
  Heart,
  MapPin,
  Plus,
  Repeat,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/data/products';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function MarketplacePage() {
  const { marketplaceListings } = useApp();
  const [query, setQuery] = useState('');
  const [capacity, setCapacity] = useState('All');
  const [condition, setCondition] = useState('All');
  const [sort, setSort] = useState<'featured' | 'price-low' | 'price-high' | 'health'>('featured');
  const [showFilters, setShowFilters] = useState(false);

  const capacities = ['All', '1.0 Ton', '1.5 Ton', '1.8 Ton', '2.0 Ton'];
  const conditions = ['All', 'Like New', 'Excellent', 'Good'];

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();

    return marketplaceListings
      .filter((item) => {
        const text = `${item.brand} ${item.model} ${item.location} ${item.type}`.toLowerCase();
        const matchesQuery = !q || text.includes(q);
        const matchesCap = capacity === 'All' || item.capacity === capacity;
        const matchesCond = condition === 'All' || item.condition === condition;
        return matchesQuery && matchesCap && matchesCond;
      })
      .sort((a, b) => {
        if (sort === 'price-low') return a.price - b.price;
        if (sort === 'price-high') return b.price - a.price;
        if (sort === 'health') return b.healthScore - a.healthScore;
        return b.healthScore * 10 - a.healthScore * 10;
      });
  }, [marketplaceListings, query, capacity, condition, sort]);

  return (
    <main className="landing-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-16">
        {/* Hero Banner with Sell CTA */}
        <section className="glass-card p-8 sm:p-10 mb-8 bg-gradient-to-r from-[var(--cool-surface)] via-[var(--cool-surface)] to-[var(--cool-primary)]/15">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="eyebrow flex items-center gap-1.5">
                <Repeat size={15} /> Verified Pre-Owned AC Marketplace
              </div>
              <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[var(--cool-text)]">
                Tested, Certified, and <span>Ready to Cool.</span>
              </h1>
              <p className="mt-3 text-sm text-[var(--cool-muted)] leading-relaxed">
                Save up to 55% on thoroughly inspected air conditioners. Every unit comes with certified health scores, clean refrigerant checks, and optional warranty.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/marketplace/sell"
                className="cool-button cool-button-primary py-3 px-5 text-sm font-black flex items-center gap-2"
              >
                <Plus size={16} /> Sell Your AC
              </Link>
              <a
                href="#listings"
                className="cool-button cool-button-secondary py-3 px-5 text-sm font-black"
              >
                Browse Listings
              </a>
            </div>
          </div>
        </section>

        {/* Toolbar */}
        <section id="listings" className="shop-toolbar glass-card mb-6">
          <div className="shop-search-wrap">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search by brand, model, area (e.g. Indiranagar)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="shop-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="shop-filter-button"
            onClick={() => setShowFilters((open) => !open)}
          >
            <Filter size={16} />
            <span>Filters</span>
            <ChevronDown
              size={16}
              style={{
                transform: showFilters ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
              }}
            />
          </button>

          <div className="shop-sort">
            <span>Sort:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
            >
              <option value="featured">Best Value &amp; Health</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="health">Highest Health Score</option>
            </select>
          </div>
        </section>

        {/* Filter Drawer */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="shop-filter-panel glass-card mb-6 overflow-hidden"
            >
              <div className="shop-filter-group">
                <label>Tonnage</label>
                <div className="shop-pills">
                  {capacities.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={capacity === c ? 'active' : ''}
                      onClick={() => setCapacity(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="shop-filter-group">
                <label>Condition</label>
                <div className="shop-pills">
                  {conditions.map((cond) => (
                    <button
                      key={cond}
                      type="button"
                      className={condition === cond ? 'active' : ''}
                      onClick={() => setCondition(cond)}
                    >
                      {cond}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className="shop-clear hover:text-[var(--cool-primary)]"
                  onClick={() => {
                    setQuery('');
                    setCapacity('All');
                    setCondition('All');
                    setSort('featured');
                  }}
                >
                  Reset all filters
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Listings Count Header */}
        <div className="flex items-center justify-between text-xs font-bold text-[var(--cool-muted)] mb-5">
          <div>
            Showing <strong className="text-[var(--cool-text)]">{filteredListings.length}</strong> verified used ACs
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Technician Inspected</span>
          </div>
        </div>

        {/* Listings Grid */}
        {filteredListings.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((item) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-5 flex flex-col justify-between group hover:border-[var(--cool-primary)]/50 transition-all"
              >
                <div>
                  {/* Art Canvas */}
                  <div className={`product-art product-art-${item.tone} h-48 rounded-2xl relative overflow-hidden flex items-center justify-center`}>
                    <div className="product-art-ring" />
                    <div className="product-unit w-[75%]">
                      <div className="product-vent" />
                    </div>

                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-black text-white">
                        {item.condition}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 backdrop-blur-md text-[10px] font-black text-emerald-400 border border-emerald-500/30">
                        {item.healthScore}% Health
                      </span>
                    </div>

                    <div className="absolute bottom-3 right-3 text-[10px] font-black px-2 py-0.5 rounded-md bg-white/80 dark:bg-black/60 text-[var(--cool-text)]">
                      {item.ageYears} yrs used
                    </div>
                  </div>

                  {/* Body */}
                  <div className="mt-4">
                    <div className="text-[11px] font-black uppercase tracking-wider text-[var(--cool-muted)]">
                      {item.brand} · {item.type}
                    </div>
                    <Link
                      href={`/marketplace/${item.id}`}
                      className="mt-1 block text-lg font-black text-[var(--cool-text)] group-hover:text-[var(--cool-primary)] transition-colors"
                    >
                      {item.model}
                    </Link>

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--cool-muted)]">
                      <MapPin size={13} className="text-[var(--cool-primary)]" />
                      <span>{item.location}</span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.features.slice(0, 2).map((f) => (
                        <span key={f} className="px-2 py-0.5 rounded-md bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] text-[10px] font-semibold text-[var(--cool-muted)]">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Price and CTA */}
                <div className="mt-6 pt-4 border-t border-[var(--cool-border)] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-black text-xl text-[var(--cool-text)]">
                      {formatINR(item.price)}
                    </div>
                    <div className="text-[10px] text-[var(--cool-muted)]">
                      Original: <del>{formatINR(item.originalPrice)}</del>
                    </div>
                  </div>

                  <Link
                    href={`/marketplace/${item.id}`}
                    className="cool-button cool-button-primary text-xs py-2 px-3.5 flex items-center gap-1"
                  >
                    View Details <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 text-center max-w-md mx-auto my-8">
            <h2 className="text-xl font-black text-[var(--cool-text)]">No matching used ACs</h2>
            <p className="mt-2 text-sm text-[var(--cool-muted)]">
              Try adjusting the capacity or search keyword.
            </p>
            <button
              type="button"
              className="cool-button cool-button-primary mt-5 inline-flex items-center gap-2 text-xs"
              onClick={() => {
                setQuery('');
                setCapacity('All');
                setCondition('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        <Footer />
      </div>
    </main>
  );
}
