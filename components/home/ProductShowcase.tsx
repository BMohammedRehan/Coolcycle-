'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Gauge, ShieldCheck, Star } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { products } from '@/lib/data/products';

export function ProductShowcase() {
  const featured = products.slice(0, 3);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {featured.map((product, index) => (
        <Link key={product.id} href={`/shop/${product.id}`} className="block group">
          <GlassCard interactive className="product-card p-5 transition-transform duration-300 group-hover:-translate-y-1.5">
            <div className={`product-art product-art-${product.tone}`}>
              <div className="product-art-ring" />
              <div className="product-unit">
                <div className="product-vent" />
              </div>
              <div className="product-air product-air-a" />
              <div className="product-air product-air-b" />
            </div>

            <div className="mt-5 flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--cool-muted)]">
                  {product.brand}
                </div>
                <h3 className="mt-1 text-xl font-black group-hover:text-[var(--cool-primary)] transition-colors">
                  {product.model}
                </h3>
              </div>
              <div className="rounded-full bg-[var(--cool-primary)]/10 px-3 py-1 text-xs font-black text-[var(--cool-primary)]">
                {product.badge}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-4 text-xs font-bold text-[var(--cool-muted)]">
              <span className="inline-flex items-center gap-1">
                <Star size={14} className="text-[var(--cool-accent)] fill-current" /> {product.rating}
              </span>
              <span className="inline-flex items-center gap-1">
                <Gauge size={14} /> {product.stars} Star
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={14} /> {product.warranty}
              </span>
            </div>

            <div className="mt-5 flex items-end justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[var(--cool-muted)]">Starting from</div>
                <div className="mt-0.5 text-2xl font-black">
                  ₹{product.price.toLocaleString('en-IN')}
                </div>
              </div>
              <span className="icon-button group-hover:bg-[var(--cool-primary)] group-hover:text-[#042A3A] transition-colors" aria-label={`View ${product.model}`}>
                <ArrowUpRight size={18} />
              </span>
            </div>
            <div className="product-index">0{index + 1}</div>
          </GlassCard>
        </Link>
      ))}
    </div>
  );
}