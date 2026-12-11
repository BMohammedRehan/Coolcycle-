'use client';

import { motion } from 'motion/react';
import { Award, BadgeCheck, Briefcase, ChevronRight, Clock, Star } from 'lucide-react';
import type { Technician } from '@/lib/data/services';

interface TechnicianCardProps {
  technician: Technician;
  isSelected: boolean;
  onSelect: (tech: Technician) => void;
}

function StarRating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="tech-stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={12}
          fill={i <= Math.round(rating) ? 'currentColor' : 'none'}
        />
      ))}
      <strong>{rating.toFixed(1)}</strong>
      <span style={{ fontSize: '0.68rem', color: 'var(--cool-muted)', marginLeft: '3px' }}>
        ({reviews})
      </span>
    </div>
  );
}

export function TechnicianCard({ technician, isSelected, onSelect }: TechnicianCardProps) {
  const isAvailable = technician.availability === 'Available';

  return (
    <motion.button
      key={technician.id}
      className={`tech-card ${isSelected ? 'tech-card-selected' : ''} ${
        !isAvailable ? 'tech-card-busy' : ''
      }`}
      onClick={() => isAvailable && onSelect(technician)}
      whileHover={isAvailable ? { y: -2 } : {}}
      whileTap={isAvailable ? { scale: 0.99 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      type="button"
      disabled={!isAvailable}
      aria-pressed={isSelected}
    >
      <div className="tech-avatar">
        {technician.avatar}
        {technician.verified && (
          <span className="tech-verified" title="Background verified specialist">
            <BadgeCheck size={14} />
          </span>
        )}
      </div>

      <div className="tech-info">
        <div className="tech-name-row">
          <strong>{technician.name}</strong>
          {technician.badge && (
            <span className="tech-badge">
              <Award size={11} />
              {technician.badge}
            </span>
          )}
        </div>

        <span className="tech-specialty">{technician.specialty}</span>
        <StarRating rating={technician.rating} reviews={technician.reviews} />

        <div className="tech-stats">
          <span>
            <Briefcase size={12} /> {technician.jobs} jobs
          </span>
          <span>
            <Clock size={12} /> {technician.experience} exp
          </span>
          <span
            className={`tech-avail ${
              isAvailable ? 'tech-avail-ok' : 'tech-avail-busy'
            }`}
          >
            {technician.availability}
          </span>
        </div>
      </div>

      <div className="tech-right">
        <div className="tech-arrival">
          <span>Est. arrival</span>
          <strong>{technician.estimatedArrival}</strong>
        </div>
        <ChevronRight size={18} className="tech-arrow" />
      </div>
    </motion.button>
  );
}
