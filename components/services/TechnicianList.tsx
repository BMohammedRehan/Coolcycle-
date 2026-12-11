'use client';

import { useMemo, useState } from 'react';
import { ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { TechnicianCard } from './TechnicianCard';
import { technicians, type Technician } from '@/lib/data/services';

interface TechnicianListProps {
  selected: Technician | null;
  onSelect: (tech: Technician) => void;
}

type FilterOption = 'all' | 'top_rated' | 'fastest';

export function TechnicianList({ selected, onSelect }: TechnicianListProps) {
  const [filter, setFilter] = useState<FilterOption>('all');

  const filteredTechnicians = useMemo(() => {
    switch (filter) {
      case 'top_rated':
        return [...technicians].sort((a, b) => b.rating - a.rating);
      case 'fastest':
        return [...technicians].sort((a, b) => {
          const aMin = parseInt(a.estimatedArrival.split('-')[0] || '99', 10);
          const bMin = parseInt(b.estimatedArrival.split('-')[0] || '99', 10);
          return aMin - bMin;
        });
      default:
        return technicians;
    }
  }, [filter]);

  return (
    <div className="tech-selector">
      <div className="svc-selector-heading">
        <span className="eyebrow">Step 5 • Technician Selection</span>
        <h2>Choose your verified technician</h2>
        <p>
          Every CoolCycle specialist is police-verified, factory-trained, and rated by customers in your neighborhood.
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
        <button
          type="button"
          onClick={() => setFilter('all')}
          style={{
            padding: '7px 14px',
            borderRadius: '999px',
            border: filter === 'all' ? '1px solid var(--cool-primary)' : '1px solid var(--cool-border)',
            background: filter === 'all' ? 'color-mix(in srgb, var(--cool-primary) 14%, var(--cool-surface))' : 'transparent',
            color: filter === 'all' ? 'var(--cool-primary)' : 'var(--cool-muted)',
            fontSize: '0.74rem',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          All Specialists ({technicians.length})
        </button>

        <button
          type="button"
          onClick={() => setFilter('top_rated')}
          style={{
            padding: '7px 14px',
            borderRadius: '999px',
            border: filter === 'top_rated' ? '1px solid var(--cool-primary)' : '1px solid var(--cool-border)',
            background: filter === 'top_rated' ? 'color-mix(in srgb, var(--cool-primary) 14%, var(--cool-surface))' : 'transparent',
            color: filter === 'top_rated' ? 'var(--cool-primary)' : 'var(--cool-muted)',
            fontSize: '0.74rem',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <Sparkles size={12} />
          Highest Rated
        </button>

        <button
          type="button"
          onClick={() => setFilter('fastest')}
          style={{
            padding: '7px 14px',
            borderRadius: '999px',
            border: filter === 'fastest' ? '1px solid var(--cool-primary)' : '1px solid var(--cool-border)',
            background: filter === 'fastest' ? 'color-mix(in srgb, var(--cool-primary) 14%, var(--cool-surface))' : 'transparent',
            color: filter === 'fastest' ? 'var(--cool-primary)' : 'var(--cool-muted)',
            fontSize: '0.74rem',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          Fastest Arrival
        </button>
      </div>

      {/* Technician Cards List */}
      <div className="tech-list">
        {filteredTechnicians.map((tech) => (
          <TechnicianCard
            key={tech.id}
            technician={tech}
            isSelected={selected?.id === tech.id}
            onSelect={onSelect}
          />
        ))}
      </div>

      {/* Trust & Safety Assurance Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 18px',
          borderRadius: '16px',
          background: 'color-mix(in srgb, var(--cool-surface-strong) 80%, transparent)',
          border: '1px solid var(--cool-border)',
          fontSize: '0.74rem',
          color: 'var(--cool-muted)',
        }}
      >
        <ShieldCheck size={20} style={{ color: 'var(--cool-primary)', flexShrink: 0 }} />
        <div>
          <strong style={{ color: 'var(--cool-text)', display: 'block' }}>
            CoolCycle Verified Guarantee
          </strong>
          Technicians arrive in uniform with sanitized digital pressure gauges and genuine manufacturer spares.
        </div>
      </div>
    </div>
  );
}
