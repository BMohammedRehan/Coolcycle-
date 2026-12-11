'use client';

import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { BOOKING_STEPS, type BookingStep } from '@/lib/data/services';

interface BookingProgressProps {
  current: BookingStep;
  onStepClick?: (step: BookingStep) => void;
  completedSteps: BookingStep[];
}

export function BookingProgress({ current, onStepClick, completedSteps }: BookingProgressProps) {
  const currentIndex = BOOKING_STEPS.findIndex((s) => s.id === current);

  return (
    <nav className="bp-root" aria-label="Booking journey progress">
      <div className="bp-track">
        {BOOKING_STEPS.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id as BookingStep);
          const isCurrent = step.id === current;
          const isClickable = (isCompleted || index < currentIndex) && !!onStepClick;
          const state = isCompleted ? 'done' : isCurrent ? 'active' : 'idle';

          return (
            <div key={step.id} className="bp-step-wrap">
              {index > 0 && (
                <div
                  className={`bp-connector ${
                    index <= currentIndex ? 'bp-connector-done' : ''
                  }`}
                />
              )}
              <button
                className={`bp-step bp-step-${state}`}
                onClick={() => isClickable && onStepClick(step.id as BookingStep)}
                disabled={!isClickable && !isCurrent}
                aria-current={isCurrent ? 'step' : undefined}
                title={`${step.label}: ${step.description}`}
                type="button"
              >
                {isCompleted ? (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  >
                    <Check size={13} strokeWidth={3} />
                  </motion.span>
                ) : (
                  <span className="bp-step-num">{step.step}</span>
                )}
              </button>
              <span className={`bp-step-label bp-label-${state}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
