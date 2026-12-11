'use client';

import { motion } from 'motion/react';
import { Banknote, CreditCard, Lock, ShieldCheck, Zap } from 'lucide-react';
import type { PaymentMethodType } from '@/lib/data/services';

interface PaymentMethodProps {
  selectedMethod: PaymentMethodType | null;
  onSelect: (method: PaymentMethodType) => void;
}

export function PaymentMethod({ selectedMethod, onSelect }: PaymentMethodProps) {
  return (
    <div className="bsum-payment glass-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <h3 className="bsum-section-title" style={{ margin: 0 }}>
          Payment Method
        </h3>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.66rem', color: 'var(--cool-muted)', fontWeight: 800 }}>
          <Lock size={11} /> 256-bit Encrypted
        </span>
      </div>

      <div className="bsum-payment-options">
        {/* Pay Online Option */}
        <button
          type="button"
          className={`bsum-pay-opt ${selectedMethod === 'online' ? 'bsum-pay-selected' : ''}`}
          onClick={() => onSelect('online')}
          aria-pressed={selectedMethod === 'online'}
        >
          <div className="bsum-pay-icon">
            <CreditCard size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <strong>Pay Online</strong>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  padding: '2px 6px',
                  borderRadius: '999px',
                  background: 'color-mix(in srgb, var(--cool-primary) 15%, transparent)',
                  color: 'var(--cool-primary)',
                  fontSize: '0.58rem',
                  fontWeight: 900,
                  textTransform: 'uppercase',
                }}
              >
                <Zap size={9} /> Fast Checkout
              </span>
            </div>
            <span>UPI (GPay, PhonePe), Cards & Net Banking</span>
          </div>
          {selectedMethod === 'online' && (
            <motion.div
              className="bsum-pay-check"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
            >
              <ShieldCheck size={20} />
            </motion.div>
          )}
        </button>

        {/* Pay After Service Option */}
        <button
          type="button"
          className={`bsum-pay-opt ${selectedMethod === 'cash' ? 'bsum-pay-selected' : ''}`}
          onClick={() => onSelect('cash')}
          aria-pressed={selectedMethod === 'cash'}
        >
          <div className="bsum-pay-icon">
            <Banknote size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <strong>Pay After Service</strong>
              <span
                style={{
                  padding: '2px 6px',
                  borderRadius: '999px',
                  background: 'color-mix(in srgb, #22c55e 15%, transparent)',
                  color: '#16a34a',
                  fontSize: '0.58rem',
                  fontWeight: 900,
                  textTransform: 'uppercase',
                }}
              >
                Zero Advance
              </span>
            </div>
            <span>Cash or UPI QR to technician upon completion</span>
          </div>
          {selectedMethod === 'cash' && (
            <motion.div
              className="bsum-pay-check"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
            >
              <ShieldCheck size={20} />
            </motion.div>
          )}
        </button>
      </div>
    </div>
  );
}
