'use client';

import { motion } from 'motion/react';
import {
  CalendarDays,
  ChevronRight,
  Clock,
  HelpCircle,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import { PaymentMethod } from './PaymentMethod';
import {
  calculatePricing,
  formatDate,
  formatINR,
  type BookingState,
  type PaymentMethodType,
} from '@/lib/data/services';

interface BookingSummaryProps {
  booking: BookingState;
  onPaymentChange: (method: PaymentMethodType) => void;
  onConfirm: () => void;
  isSubmitting?: boolean;
}

export function BookingSummary({
  booking,
  onPaymentChange,
  onConfirm,
  isSubmitting = false,
}: BookingSummaryProps) {
  const { service, issue, location, date, timeSlot, technician, paymentMethod } =
    booking;

  const pricing = calculatePricing(service?.priceValue || 0);

  const canConfirm =
    !!service &&
    !!date &&
    !!timeSlot &&
    !!technician &&
    !!paymentMethod &&
    !!location.address &&
    location.address.trim().length >= 5;

  return (
    <div className="bsum-root">
      <div className="svc-selector-heading">
        <span className="eyebrow">Step 6 • Review & Confirm</span>
        <h2>Review your booking</h2>
        <p>Verify your service details, choose your payment mode, and confirm dispatch.</p>
      </div>

      <div className="bsum-layout">
        {/* Left Card: Summary Details */}
        <div className="bsum-details glass-card">
          <h3 className="bsum-section-title">Service Details</h3>

          <div className="bsum-row">
            <div className="bsum-row-icon">
              <Wrench size={16} />
            </div>
            <div>
              <label>Service Category</label>
              <strong>{service?.title ?? '—'}</strong>
              {service && (
                <span className="bsum-sub">{service.duration} duration</span>
              )}
            </div>
          </div>

          {issue && (
            <div className="bsum-row">
              <div className="bsum-row-icon">
                <span style={{ fontSize: '14px' }}>🔍</span>
              </div>
              <div>
                <label>Reported Issue</label>
                <strong>{issue.label}</strong>
                {booking.issueNote && (
                  <span className="bsum-sub">&quot;{booking.issueNote}&quot;</span>
                )}
              </div>
            </div>
          )}

          <div className="bsum-row">
            <div className="bsum-row-icon">
              <MapPin size={16} />
            </div>
            <div>
              <label>Service Location</label>
              <strong>{location.address || '—'}</strong>
              {location.landmark && (
                <span className="bsum-sub">Landmark: {location.landmark}</span>
              )}
            </div>
          </div>

          <div className="bsum-row">
            <div className="bsum-row-icon">
              <CalendarDays size={16} />
            </div>
            <div>
              <label>Service Date</label>
              <strong>{date ? formatDate(date) : '—'}</strong>
            </div>
          </div>

          <div className="bsum-row">
            <div className="bsum-row-icon">
              <Clock size={16} />
            </div>
            <div>
              <label>Scheduled Slot</label>
              <strong>{timeSlot?.label ?? '—'}</strong>
            </div>
          </div>

          <div className="bsum-row">
            <div className="bsum-row-icon">
              <User size={16} />
            </div>
            <div>
              <label>Assigned Specialist</label>
              <strong>{technician?.name ?? '—'}</strong>
              {technician && (
                <span className="bsum-sub">
                  {technician.specialty} • {technician.rating} ★ ({technician.jobs} jobs)
                </span>
              )}
            </div>
          </div>

          <div
            style={{
              marginTop: '18px',
              padding: '12px 14px',
              borderRadius: '14px',
              background: 'color-mix(in srgb, var(--cool-primary) 6%, transparent)',
              border: '1px solid color-mix(in srgb, var(--cool-primary) 14%, transparent)',
              fontSize: '0.72rem',
              color: 'var(--cool-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <ShieldCheck size={18} style={{ color: 'var(--cool-primary)', flexShrink: 0 }} />
            <span>Includes 30-day rework warranty and verified original parts guarantee.</span>
          </div>
        </div>

        {/* Right Column: Pricing & Payment */}
        <div className="bsum-right">
          {/* Price Breakdown */}
          <div className="bsum-price glass-card">
            <h3 className="bsum-section-title">Transparent Pricing</h3>

            <div className="bsum-price-row">
              <span>Service Base Charge</span>
              <strong>{formatINR(pricing.basePrice)}</strong>
            </div>

            <div className="bsum-price-row">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                Safety & Sanitization Fee
              </span>
              <strong>{formatINR(pricing.platformFee)}</strong>
            </div>

            <div className="bsum-price-row">
              <span>GST (18%)</span>
              <strong>{formatINR(pricing.taxes)}</strong>
            </div>

            <div className="bsum-price-row bsum-price-total">
              <span>Total Estimated Amount</span>
              <strong style={{ color: 'var(--cool-primary)' }}>
                {formatINR(pricing.total)}
              </strong>
            </div>

            <p className="bsum-price-note">
              No hidden fees. Any required replacement parts are quoted transparently on-site before replacement.
            </p>
          </div>

          {/* Payment Method Selector */}
          <PaymentMethod
            selectedMethod={paymentMethod}
            onSelect={onPaymentChange}
          />

          {/* Confirm Button */}
          <motion.button
            className={`bsum-confirm-btn cool-button cool-button-primary ${
              !canConfirm || isSubmitting ? 'bsum-confirm-disabled' : ''
            }`}
            onClick={() => canConfirm && !isSubmitting && onConfirm()}
            whileTap={canConfirm && !isSubmitting ? { scale: 0.97 } : {}}
            type="button"
            disabled={!canConfirm || isSubmitting}
          >
            {isSubmitting ? 'Booking Technician...' : 'Confirm & Book Service'}
            <ChevronRight size={18} />
          </motion.button>

          {!canConfirm && (
            <p className="bsum-incomplete">
              Please ensure all service details and payment options are selected.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
