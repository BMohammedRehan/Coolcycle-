'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Box,
  Calendar,
  ChevronRight,
  Clock,
  Package,
  ShoppingBag,
  Truck,
  Wrench,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/data/products';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function OrdersPage() {
  const { orders } = useApp();
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all');

  const filteredOrders = orders.filter((order) => {
    if (filter === 'active') return order.status !== 'Delivered' && order.status !== 'Cancelled';
    if (filter === 'delivered') return order.status === 'Delivered';
    return true;
  });

  return (
    <main className="landing-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="eyebrow">Customer Orders</div>
            <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-[var(--cool-text)]">
              Your Orders &amp; Deliveries
            </h1>
          </div>
          <Link href="/shop" className="cool-button cool-button-primary text-xs py-2.5 px-4 w-fit">
            <ShoppingBag size={15} /> Shop New ACs
          </Link>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'all', label: `All Orders (${orders.length})` },
            { id: 'active', label: `In Transit (${orders.filter((o) => o.status !== 'Delivered').length})` },
            { id: 'delivered', label: `Delivered (${orders.filter((o) => o.status === 'Delivered').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                filter === tab.id
                  ? 'bg-[var(--cool-primary)] text-[#042A3A]'
                  : 'bg-[var(--cool-surface-strong)] text-[var(--cool-muted)] border border-[var(--cool-border)] hover:text-[var(--cool-text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {filteredOrders.length > 0 ? (
          <div className="space-y-5">
            {filteredOrders.map((order) => {
              const statusColors = {
                Delivered: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
                Shipped: 'bg-cyan-500/15 text-cyan-500 border-cyan-500/30',
                Processing: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
                Confirmed: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
                Pending: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
                Cancelled: 'bg-red-500/15 text-red-500 border-red-500/30',
              };

              return (
                <div
                  key={order.id}
                  className="glass-card p-6 sm:p-7 transition-all hover:border-[var(--cool-primary)]/40"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--cool-border)]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[var(--cool-primary)]/15 text-[var(--cool-primary)] flex items-center justify-center">
                        <Package size={20} />
                      </div>
                      <div>
                        <div className="font-black text-base text-[var(--cool-text)]">
                          Order #{order.orderNumber}
                        </div>
                        <div className="text-xs text-[var(--cool-muted)] flex items-center gap-2 mt-0.5">
                          <span>Placed on {order.date}</span>
                          <span>•</span>
                          <span>{order.paymentMethod}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black border ${
                          statusColors[order.status] || 'bg-slate-500/20 text-slate-300'
                        }`}
                      >
                        {order.status}
                      </span>
                      <Link
                        href={`/orders/${order.id}`}
                        className="cool-button cool-button-secondary text-xs py-2 px-3 flex items-center gap-1"
                      >
                        Track Order <ChevronRight size={14} />
                      </Link>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="py-4 space-y-3">
                    {order.items.map(({ product, quantity }) => (
                      <div key={product.id} className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] flex items-center justify-center text-[9px] font-bold text-[var(--cool-primary)]`}>
                            {product.capacity}
                          </div>
                          <div>
                            <Link
                              href={`/shop/${product.id}`}
                              className="text-sm font-bold text-[var(--cool-text)] hover:text-[var(--cool-primary)] transition-colors"
                            >
                              {product.brand} {product.model}
                            </Link>
                            <div className="text-xs text-[var(--cool-muted)]">
                              Quantity: {quantity} · {product.stars} Star
                            </div>
                          </div>
                        </div>
                        <div className="font-black text-sm text-[var(--cool-text)]">
                          {formatINR(product.price * quantity)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Footer */}
                  <div className="pt-4 border-t border-[var(--cool-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="text-[var(--cool-muted)] flex items-center gap-1.5">
                      <Truck size={15} className="text-[var(--cool-primary)]" />
                      <span>{order.estimatedDelivery}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-[var(--cool-muted)]">
                        Total Amount:{' '}
                        <strong className="text-sm text-[var(--cool-text)] ml-1">
                          {formatINR(order.total)}
                        </strong>
                      </div>
                      <Link
                        href="/services"
                        className="text-[var(--cool-primary)] font-black hover:underline flex items-center gap-1"
                      >
                        <Wrench size={13} /> Book Service
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-card p-12 text-center max-w-md mx-auto my-12">
            <div className="w-16 h-16 rounded-3xl bg-[var(--cool-primary)]/10 text-[var(--cool-primary)] mx-auto flex items-center justify-center mb-4">
              <Box size={28} />
            </div>
            <h2 className="text-2xl font-black text-[var(--cool-text)]">No orders found</h2>
            <p className="mt-2 text-sm text-[var(--cool-muted)]">
              You don&apos;t have any orders under this category.
            </p>
            <Link
              href="/shop"
              className="cool-button cool-button-primary mt-6 inline-flex items-center gap-2"
            >
              Explore Shop <ArrowRight size={16} />
            </Link>
          </div>
        )}

        <Footer />
      </div>
    </main>
  );
}
