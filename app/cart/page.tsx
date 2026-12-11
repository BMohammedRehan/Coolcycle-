'use client';

import React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { formatINR } from '@/lib/data/products';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function CartPage() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartTax,
    cartTotal,
    cartCount,
  } = useApp();

  return (
    <main className="landing-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-8 pb-16">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <div className="eyebrow">Shopping Cart</div>
            <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-[var(--cool-text)]">
              Your Cooling Selection ({cartCount})
            </h1>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-bold text-[var(--cool-muted)] hover:text-red-500 transition-colors"
            >
              Clear Cart
            </button>
          )}
        </div>

        {cart.length > 0 ? (
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              <AnimatePresence>
                {cart.map(({ product, quantity }) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
                  >
                    <div className="flex items-center gap-4">
                      <Link href={`/shop/${product.id}`} className="block flex-shrink-0">
                        <div className={`w-20 h-20 rounded-2xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] flex items-center justify-center p-2 product-art-${product.tone}`}>
                          <div className="w-14 h-8 rounded-md bg-white dark:bg-slate-800 shadow-md flex items-center justify-center text-[8px] font-black text-[var(--cool-primary)]">
                            {product.inverter ? 'IN' : 'AC'}
                          </div>
                        </div>
                      </Link>
                      <div>
                        <div className="text-[11px] font-black uppercase tracking-wider text-[var(--cool-muted)]">
                          {product.brand} · {product.capacity}
                        </div>
                        <Link
                          href={`/shop/${product.id}`}
                          className="text-base sm:text-lg font-black text-[var(--cool-text)] hover:text-[var(--cool-primary)] transition-colors"
                        >
                          {product.model}
                        </Link>
                        <div className="mt-1 text-xs text-[var(--cool-muted)]">
                          {product.stars} Star · {product.warranty}
                        </div>
                        <div className="mt-1 font-black text-sm text-[var(--cool-text)] sm:hidden">
                          {formatINR(product.price * quantity)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto sm:gap-6">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 rounded-xl bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[var(--cool-primary)]/10 text-[var(--cool-text)]"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-xs font-black text-[var(--cool-text)]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[var(--cool-primary)]/10 text-[var(--cool-text)]"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Line Price */}
                      <div className="hidden sm:block text-right min-w-[100px]">
                        <div className="font-black text-base text-[var(--cool-text)]">
                          {formatINR(product.price * quantity)}
                        </div>
                        {quantity > 1 && (
                          <div className="text-[10px] text-[var(--cool-muted)]">
                            {formatINR(product.price)} each
                          </div>
                        )}
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--cool-muted)] hover:text-red-500 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <div className="pt-4 flex items-center justify-between">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[var(--cool-primary)] hover:underline"
                >
                  <ArrowLeft size={15} /> Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Summary Box */}
            <div className="lg:col-span-4">
              <div className="glass-card p-6 sm:p-7 space-y-5 sticky top-24">
                <h3 className="text-sm font-black uppercase tracking-wider text-[var(--cool-muted)]">
                  Order Summary
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-[var(--cool-text)]">
                    <span>Items Subtotal</span>
                    <span className="font-bold">{formatINR(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--cool-text)]">
                    <span>GST (18% Estimated)</span>
                    <span className="font-bold">{formatINR(cartTax)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-500">
                    <span className="flex items-center gap-1">
                      <Truck size={15} /> Express Delivery
                    </span>
                    <span className="font-bold">FREE</span>
                  </div>
                  <div className="pt-3 border-t border-[var(--cool-border)] flex justify-between text-base sm:text-lg font-black text-[var(--cool-text)]">
                    <span>Total Amount</span>
                    <span className="text-[var(--cool-primary)]">{formatINR(cartTotal)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="cool-button cool-button-primary w-full py-4 text-sm font-black flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <ArrowRight size={17} />
                </Link>

                <div className="pt-3 space-y-2 text-[11px] text-[var(--cool-muted)] border-t border-[var(--cool-border)]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={15} className="text-[var(--cool-primary)] flex-shrink-0" />
                    <span>Safe &amp; Secure 256-Bit SSL Encrypted Checkout</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck size={15} className="text-[var(--cool-primary)] flex-shrink-0" />
                    <span>Free Doorstep Delivery with Unboxing Inspection</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-card p-12 text-center max-w-md mx-auto my-12">
            <div className="w-16 h-16 rounded-3xl bg-[var(--cool-primary)]/10 text-[var(--cool-primary)] mx-auto flex items-center justify-center mb-4">
              <ShoppingBag size={28} />
            </div>
            <h2 className="text-2xl font-black text-[var(--cool-text)]">Your cart is empty</h2>
            <p className="mt-2 text-sm text-[var(--cool-muted)]">
              Discover curated energy-efficient air conditioners with expert-backed specs.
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
