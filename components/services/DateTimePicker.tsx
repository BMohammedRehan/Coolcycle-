'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Clock, Sparkles } from 'lucide-react';
import { buildCalendar, timeSlots, type TimeSlot } from '@/lib/data/services';

interface DateTimePickerProps {
  selectedDate: string | null;
  selectedSlot: TimeSlot | null;
  onDateChange: (date: string) => void;
  onSlotChange: (slot: TimeSlot) => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function pad(n: number) {
  return n.toString().padStart(2, '0');
}

export function DateTimePicker({
  selectedDate,
  selectedSlot,
  onDateChange,
  onSlotChange,
}: DateTimePickerProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const days = useMemo(
    () => buildCalendar(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function isDisabled(day: number) {
    const d = new Date(viewYear, viewMonth, day);
    d.setHours(0, 0, 0, 0);
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return d < t;
  }

  function isoDate(day: number) {
    return `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
  }

  const periods: { label: string; slots: TimeSlot[] }[] = [
    { label: 'Morning', slots: timeSlots.filter((s) => s.period === 'morning') },
    { label: 'Afternoon', slots: timeSlots.filter((s) => s.period === 'afternoon') },
    { label: 'Evening', slots: timeSlots.filter((s) => s.period === 'evening') },
  ];

  return (
    <div className="dtp-root">
      <div className="svc-selector-heading">
        <span className="eyebrow">Step 4 • Schedule</span>
        <h2>Select date & arrival slot</h2>
        <p>Pick a time that aligns with your schedule. Instant slot confirmation.</p>
      </div>

      <div className="dtp-layout">
        {/* Calendar Picker */}
        <div className="dtp-calendar glass-card">
          <div className="dtp-cal-header">
            <button
              type="button"
              className="dtp-nav-btn"
              onClick={prevMonth}
              aria-label="Previous month"
            >
              <ChevronLeft size={17} />
            </button>
            <strong>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </strong>
            <button
              type="button"
              className="dtp-nav-btn"
              onClick={nextMonth}
              aria-label="Next month"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="dtp-day-names">
            {DAY_NAMES.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="dtp-days">
            {days.map((day, i) => {
              if (!day) return <span key={`empty-${i}`} />;
              const iso = isoDate(day);
              const disabled = isDisabled(day);
              const isSelected = selectedDate === iso;
              const isToday =
                iso === isoDate(today.getDate()) &&
                viewMonth === today.getMonth() &&
                viewYear === today.getFullYear();

              return (
                <button
                  key={iso}
                  type="button"
                  className={`dtp-day ${disabled ? 'dtp-day-disabled' : ''} ${
                    isSelected ? 'dtp-day-selected' : ''
                  } ${isToday ? 'dtp-day-today' : ''}`}
                  onClick={() => !disabled && onDateChange(iso)}
                  disabled={disabled}
                  aria-pressed={isSelected}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slot Picker */}
        <div className="dtp-slots">
          {!selectedDate ? (
            <div className="dtp-slots-prompt">
              <Clock size={32} style={{ opacity: 0.5 }} />
              <p>Please select a date on the calendar to view available technician slots.</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Sparkles size={15} style={{ color: 'var(--cool-primary)' }} />
                <span style={{ fontSize: '0.82rem', fontWeight: 800 }}>
                  Available slots for {selectedDate}
                </span>
              </div>

              {periods.map((period) => (
                <div key={period.label} className="dtp-period">
                  <span className="dtp-period-label">{period.label}</span>
                  <div className="dtp-slots-grid">
                    {period.slots.map((slot) => {
                      const isSelected = selectedSlot?.id === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          className={`dtp-slot ${
                            !slot.available ? 'dtp-slot-busy' : ''
                          } ${isSelected ? 'dtp-slot-selected' : ''}`}
                          onClick={() => slot.available && onSlotChange(slot)}
                          disabled={!slot.available}
                          aria-pressed={isSelected}
                        >
                          {slot.label}
                          {!slot.available && (
                            <span className="dtp-slot-busy-label">Reserved</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
