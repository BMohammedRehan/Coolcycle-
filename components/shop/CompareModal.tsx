'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, BrainCircuit } from 'lucide-react';
import { CoolingProduct, formatINR } from '@/lib/data/products';
import { useApp } from '@/lib/context/AppContext';

interface CompareModalProps {
  products: CoolingProduct[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

export function CompareModal({ products, onClose, onRemove }: CompareModalProps) {
  const { addToCart } = useApp();

  return (
    <AnimatePresence>
      {products.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[var(--cool-background)]/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative bg-[var(--cool-surface-strong)] border border-[var(--cool-border)] rounded-3xl shadow-[var(--cool-shadow)] max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between p-5 border-b border-[var(--cool-border)]">
              <h2 className="text-xl font-black">Compare Models</h2>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-[var(--cool-surface)] border border-[var(--cool-border)] flex items-center justify-center text-[var(--cool-text)] hover:bg-[var(--cool-background)]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              <div className="grid gap-6 min-w-[700px]" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(280px, 1fr))` }}>

                {/* Headers */}
                {products.map((p, i) => (
                  <div key={p.id} className="relative glass-card p-5 text-center flex flex-col">
                    <button
                      type="button"
                      onClick={() => onRemove(p.id)}
                      className="absolute top-3 right-3 text-[var(--cool-muted)] hover:text-red-500"
                    >
                      <X size={18} />
                    </button>
                    {i === 0 && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-[var(--cool-primary)] to-[var(--cool-secondary)] text-[#042A3A] text-xs font-black rounded-full shadow-lg">
                        <BrainCircuit size={14} /> CoolBrain Best Match
                      </div>
                    )}
                    <h3 className="text-lg font-black mt-2">{p.brand}</h3>
                    <div className="text-[var(--cool-muted)] text-sm mb-4">{p.model}</div>

                    <div className="text-2xl font-black text-[var(--cool-primary)] mb-2">
                      {formatINR(p.price)}
                    </div>

                    <button
                      type="button"
                      className="cool-button cool-button-primary w-full py-2.5 text-sm mt-auto"
                      onClick={() => addToCart(p)}
                    >
                      Add to Cart
                    </button>
                  </div>
                ))}
              </div>

              {/* Specs Table */}
              <div className="mt-8 grid gap-x-6 min-w-[700px]" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(280px, 1fr))` }}>
                {[
                  { label: 'Capacity', key: 'capacity' },
                  { label: 'Type', key: 'type' },
                  { label: 'Energy Rating', key: 'stars', suffix: ' Star' },
                  { label: 'Inverter', key: 'inverter', boolean: true },
                  { label: 'Refrigerant', key: 'refrigerant' },
                  { label: 'Warranty', key: 'warranty' },
                  { label: 'Rating', key: 'rating', suffix: ' / 5.0' },
                  { label: 'Room Size', key: 'bestFor' },
                ].map((spec) => (
                  <React.Fragment key={spec.key}>
                    <div className="col-span-full mt-6 mb-2 border-b border-[var(--cool-border)] pb-1">
                      <span className="text-xs font-black tracking-wider uppercase text-[var(--cool-muted)]">{spec.label}</span>
                    </div>
                    {products.map((p) => (
                      <div key={`${p.id}-${spec.key}`} className="text-sm font-semibold">
                        {spec.boolean ? (
                          (p as any)[spec.key] ? <Check size={18} className="text-emerald-500" /> : <X size={18} className="text-red-500" />
                        ) : (
                          `${(p as any)[spec.key]}${spec.suffix || ''}`
                        )}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
