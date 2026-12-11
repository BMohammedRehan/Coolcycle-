'use client';

import { motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle,
  Clock,
  Droplets,
  Hammer,
  Search,
  Settings,
  Wrench,
  Zap,
} from 'lucide-react';
import { services, type ServiceType } from '@/lib/data/services';

const iconMap: Record<string, React.ReactNode> = {
  Wrench: <Wrench size={22} />,
  Settings: <Settings size={22} />,
  Hammer: <Hammer size={22} />,
  Droplets: <Droplets size={22} />,
  Search: <Search size={22} />,
  Zap: <Zap size={22} />,
};

interface ServiceSelectorProps {
  selected: ServiceType | null;
  onSelect: (service: ServiceType) => void;
}

export function ServiceSelector({ selected, onSelect }: ServiceSelectorProps) {
  return (
    <div className="svc-selector">
      <div className="svc-selector-heading">
        <span className="eyebrow">Step 1 • Selection</span>
        <h2>Choose your service</h2>
        <p>
          Select the service tailored for your air conditioner. All jobs come with our 30-day CoolCycle guarantee.
        </p>
      </div>

      <div className="svc-grid">
        {services.map((service) => {
          const isSelected = selected?.id === service.id;

          return (
            <motion.button
              key={service.id}
              className={`svc-card ${isSelected ? 'svc-card-selected' : ''}`}
              onClick={() => onSelect(service)}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              type="button"
              aria-pressed={isSelected}
            >
              {service.tag && <span className="svc-tag">{service.tag}</span>}

              <div className="svc-icon-wrap">
                {iconMap[service.icon] ?? <Wrench size={22} />}
              </div>

              <h3>{service.title}</h3>
              <p>{service.description}</p>

              {service.features && service.features.length > 0 && (
                <ul className="svc-feature-bullets" style={{ listStyle: 'none', padding: 0, margin: '8px 0', fontSize: '0.72rem', display: 'grid', gap: '4px', color: 'var(--cool-muted)' }}>
                  {service.features.slice(0, 3).map((feat, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle size={12} style={{ color: 'var(--cool-primary)', flexShrink: 0 }} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="svc-meta">
                <span className="svc-price">{service.price}</span>
                <span className="svc-duration">
                  <Clock size={13} />
                  {service.duration}
                </span>
              </div>

              {isSelected && (
                <motion.div
                  className="svc-selected-indicator"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  <BadgeCheck size={16} />
                  Selected
                </motion.div>
              )}

              <div className="svc-card-arrow">
                <ArrowRight size={16} />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
