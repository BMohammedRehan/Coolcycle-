'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronRight,
  Droplets,
  MessageSquare,
  Monitor,
  PowerOff,
  RefreshCw,
  Smartphone,
  Thermometer,
  Volume2,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { issues, type IssueType, type ServiceType } from '@/lib/data/services';

const iconMap: Record<string, React.ReactNode> = {
  Thermometer: <Thermometer size={20} />,
  Droplets: <Droplets size={20} />,
  Volume2: <Volume2 size={20} />,
  PowerOff: <PowerOff size={20} />,
  Wind: <Wind size={20} />,
  Monitor: <Monitor size={20} />,
  Smartphone: <Smartphone size={20} />,
  Zap: <Zap size={20} />,
  Wrench: <Wrench size={20} />,
  RefreshCw: <RefreshCw size={20} />,
};

interface IssueSelectorProps {
  service: ServiceType | null;
  selected: IssueType | null;
  note: string;
  onSelect: (issue: IssueType) => void;
  onNoteChange: (note: string) => void;
}

export function IssueSelector({
  service,
  selected,
  note,
  onSelect,
  onNoteChange,
}: IssueSelectorProps) {
  const [showNote, setShowNote] = useState(!!note);

  const filtered = service
    ? issues.filter((i) => i.services.includes(service.id))
    : issues;

  return (
    <div className="issue-selector">
      <div className="svc-selector-heading">
        <span className="eyebrow">Step 2 • Diagnosis</span>
        <h2>What seems to be the problem?</h2>
        <p>
          {service
            ? `Select the common symptom for your ${service.title.toLowerCase()} service, or describe it below.`
            : 'Select the primary issue with your AC unit.'}
        </p>
      </div>

      <div className="issue-grid">
        {filtered.map((issue) => {
          const isSelected = selected?.id === issue.id;

          return (
            <motion.button
              key={issue.id}
              className={`issue-card ${isSelected ? 'issue-card-selected' : ''}`}
              onClick={() => onSelect(issue)}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 350, damping: 22 }}
              type="button"
              aria-pressed={isSelected}
            >
              <div className="issue-icon">
                {iconMap[issue.icon] ?? <Wrench size={20} />}
              </div>

              <div className="issue-text">
                <strong>{issue.label}</strong>
                <span>{issue.description}</span>
              </div>

              <ChevronRight size={16} className="issue-arrow" />
            </motion.button>
          );
        })}
      </div>

      <div className="issue-note-wrap">
        {!showNote ? (
          <button
            className="issue-note-toggle"
            onClick={() => setShowNote(true)}
            type="button"
          >
            <MessageSquare size={15} />
            {note ? 'Edit issue notes' : 'Add custom notes or error code (optional)'}
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="issue-note-field"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="issue-note">Specific details / Error code</label>
              <button
                type="button"
                onClick={() => setShowNote(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--cool-muted)', fontSize: '0.7rem', cursor: 'pointer' }}
              >
                Hide
              </button>
            </div>
            <textarea
              id="issue-note"
              rows={3}
              placeholder="e.g., Started buzzing 2 days ago, error code E6 flashes after 10 minutes of cooling..."
              value={note}
              onChange={(e) => onNoteChange(e.target.value)}
            />
          </motion.div>
        )}
      </div>
    </div>
  );
}
