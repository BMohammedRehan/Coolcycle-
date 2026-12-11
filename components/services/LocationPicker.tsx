'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Bookmark,
  Building2,
  Check,
  Home,
  MapPin,
  Navigation,
  Search,
} from 'lucide-react';
import {
  PRESET_AREAS,
  SAVED_ADDRESSES,
  type LocationDetails,
  type SavedAddress,
} from '@/lib/data/services';

interface LocationPickerProps {
  location: LocationDetails;
  onChange: (loc: LocationDetails) => void;
}

export function LocationPicker({ location, onChange }: LocationPickerProps) {
  const [addressInput, setAddressInput] = useState(location.address);
  const [landmark, setLandmark] = useState(location.landmark);
  const [usingCurrent, setUsingCurrent] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(
    location.savedId || null
  );

  function handleAddressInput(val: string) {
    setAddressInput(val);
    setSelectedSavedId(null);
    if (val.length > 2) {
      setSuggestions(
        PRESET_AREAS.filter((a) => a.toLowerCase().includes(val.toLowerCase()))
      );
    } else {
      setSuggestions([]);
    }
    onChange({
      ...location,
      address: val,
      lat: null,
      lng: null,
      isSaved: false,
      savedId: undefined,
    });
  }

  function handleSelectSuggestion(s: string) {
    setAddressInput(s);
    setSuggestions([]);
    setSelectedSavedId(null);
    onChange({
      ...location,
      address: s,
      lat: 12.9716,
      lng: 77.5946,
      isSaved: false,
    });
  }

  function handleSelectSaved(saved: SavedAddress) {
    setSelectedSavedId(saved.id);
    setAddressInput(saved.address);
    setLandmark(saved.landmark || '');
    setSuggestions([]);
    onChange({
      address: saved.address,
      landmark: saved.landmark || '',
      lat: saved.lat,
      lng: saved.lng,
      isSaved: true,
      savedId: saved.id,
    });
  }

  function handleUseCurrent() {
    setUsingCurrent(true);
    setSelectedSavedId(null);
    setTimeout(() => {
      const mockAddress = '14, 3rd Cross Rd, Koramangala 4th Block, Bengaluru - 560034';
      setAddressInput(mockAddress);
      onChange({
        address: mockAddress,
        landmark: landmark || 'Near Sony World Signal',
        lat: 12.9279,
        lng: 77.6271,
        isSaved: false,
      });
      setUsingCurrent(false);
    }, 1000);
  }

  function handleLandmark(val: string) {
    setLandmark(val);
    onChange({ ...location, landmark: val });
  }

  return (
    <div className="loc-picker">
      <div className="svc-selector-heading">
        <span className="eyebrow">Step 3 • Service Location</span>
        <h2>Where should we dispatch?</h2>
        <p>
          Enter your home, apartment, or office address. Your technician will be matched based on proximity.
        </p>
      </div>

      {/* Map Radar Preview Card */}
      <div className="loc-map-placeholder glass-card">
        <div className="loc-map-inner">
          <div className="loc-map-pin">
            <MapPin size={28} />
          </div>
          <div className="loc-map-rings">
            <div className="loc-ring loc-ring-1" />
            <div className="loc-ring loc-ring-2" />
            <div className="loc-ring loc-ring-3" />
          </div>
          <div className="loc-map-label">
            {location.address ? (
              <span>{location.address}</span>
            ) : (
              <span className="loc-map-placeholder-text">
                Live radar map • Bangalore Service Hub
              </span>
            )}
          </div>
        </div>
        <div className="loc-map-overlay-badge">
          <MapPin size={13} />
          {location.address ? 'Target Destination' : 'CoolCycle Service Area'}
        </div>
      </div>

      {/* Saved Addresses Quick Chips */}
      <div className="loc-saved-wrap" style={{ display: 'grid', gap: '8px' }}>
        <span style={{ fontSize: '0.68rem', fontWeight: 850, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cool-muted)' }}>
          Saved Addresses
        </span>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {SAVED_ADDRESSES.map((saved) => {
            const isSelected = selectedSavedId === saved.id;
            return (
              <button
                key={saved.id}
                type="button"
                onClick={() => handleSelectSaved(saved)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 14px',
                  borderRadius: '14px',
                  border: isSelected
                    ? '1px solid var(--cool-primary)'
                    : '1px solid var(--cool-border)',
                  background: isSelected
                    ? 'color-mix(in srgb, var(--cool-primary) 12%, var(--cool-surface))'
                    : 'color-mix(in srgb, var(--cool-surface) 70%, transparent)',
                  color: isSelected ? 'var(--cool-primary)' : 'var(--cool-text)',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 160ms ease',
                }}
              >
                {saved.label === 'Home' ? (
                  <Home size={14} />
                ) : saved.label === 'Office' ? (
                  <Building2 size={14} />
                ) : (
                  <Bookmark size={14} />
                )}
                <span>{saved.label}</span>
                {isSelected && <Check size={13} strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Location Action */}
      <div className="loc-actions">
        <motion.button
          className={`loc-current-btn ${usingCurrent ? 'loc-current-loading' : ''}`}
          onClick={handleUseCurrent}
          whileTap={{ scale: 0.97 }}
          type="button"
          disabled={usingCurrent}
        >
          <Navigation size={16} className={usingCurrent ? 'loc-spin' : ''} />
          {usingCurrent ? 'Detecting current GPS...' : 'Use current GPS location'}
        </motion.button>
      </div>

      <div className="loc-divider">
        <span>or search address manually</span>
      </div>

      {/* Address & Landmark Inputs */}
      <div className="loc-form">
        <div className="loc-field-wrap">
          <label htmlFor="address">Street / Building / Area</label>
          <div className="loc-input-wrap">
            <Search size={16} />
            <input
              id="address"
              type="text"
              placeholder="e.g. 104 Prestige Palms, Indiranagar..."
              value={addressInput}
              onChange={(e) => handleAddressInput(e.target.value)}
              autoComplete="off"
            />
          </div>
          {suggestions.length > 0 && (
            <motion.ul
              className="loc-suggestions"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {suggestions.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => handleSelectSuggestion(s)}>
                    <MapPin size={13} />
                    {s}
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </div>

        <div className="loc-field-wrap">
          <label htmlFor="landmark">Flat / Floor / Landmark (optional)</label>
          <div className="loc-input-wrap">
            <Building2 size={16} />
            <input
              id="landmark"
              type="text"
              placeholder="e.g. Flat 4B, Opposite Apollo Pharmacy"
              value={landmark}
              onChange={(e) => handleLandmark(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="loc-note">
        <MapPin size={14} />
        <span>
          Your address is encrypted and shared solely with the assigned technician once confirmed.
        </span>
      </div>
    </div>
  );
}
