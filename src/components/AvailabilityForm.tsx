'use client';

import { useState, useEffect } from 'react';
import { WeeklyAvailability, DayOfWeek } from '@/types';
import { useApp } from '@/context/AppContext';
import { Card } from './ui/Card';
import { CapacityBar } from './ui/CapacityBar';
import { Button } from './ui/Button';

const days: { key: DayOfWeek; label: string; short: string }[] = [
  { key: 'monday', label: 'Monday', short: 'Mon' },
  { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { key: 'thursday', label: 'Thursday', short: 'Thu' },
  { key: 'friday', label: 'Friday', short: 'Fri' },
  { key: 'saturday', label: 'Saturday', short: 'Sat' },
  { key: 'sunday', label: 'Sunday', short: 'Sun' },
];

export function AvailabilityForm() {
  const { availability, setAvailability, isHydrated } = useApp();
  const [localAvailability, setLocalAvailability] =
    useState<WeeklyAvailability>(availability);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (isHydrated) {
      setLocalAvailability(availability);
    }
  }, [availability, isHydrated]);

  const handleChange = (day: DayOfWeek, value: string) => {
    const minutes = Math.max(0, Math.min(480, parseInt(value) || 0));
    setLocalAvailability((prev) => ({
      ...prev,
      [day]: minutes,
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    setAvailability(localAvailability);
    setHasChanges(false);
  };

  const totalMinutes = Object.values(localAvailability).reduce(
    (sum, min) => sum + min,
    0
  );
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  if (!isHydrated) {
    return (
      <Card>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Total Weekly Availability
            </h3>
            <p className="text-3xl font-semibold text-gray-900 mt-1">
              {totalHours}
              <span className="text-lg font-normal text-gray-500">h</span>
              {remainingMinutes > 0 && (
                <>
                  {' '}
                  {remainingMinutes}
                  <span className="text-lg font-normal text-gray-500">m</span>
                </>
              )}
            </p>
          </div>
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-light)' }}
          >
            <svg
              className="w-8 h-8"
              style={{ color: 'var(--accent)' }}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>
      </Card>

      {/* Weekly Grid */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Weekly Schedule
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Set your available study time for each day (max 8 hours)
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={!hasChanges}
            variant={hasChanges ? 'primary' : 'secondary'}
          >
            {hasChanges ? 'Save Changes' : 'Saved'}
          </Button>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {days.map(({ key, label, short }) => {
            const value = localAvailability[key];
            const isWeekend = key === 'saturday' || key === 'sunday';

            return (
              <div
                key={key}
                className={`p-4 rounded-xl transition-colors ${
                  value > 0 ? 'bg-white' : 'bg-gray-50'
                }`}
                style={{
                  border: `1px solid ${value > 0 ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {/* Day Label */}
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`text-sm font-medium ${
                      isWeekend ? 'text-gray-500' : 'text-gray-900'
                    }`}
                  >
                    <span className="hidden md:inline">{short}</span>
                    <span className="md:hidden">{label}</span>
                  </span>
                  {value === 0 && (
                    <span className="text-xs text-gray-400">Off</span>
                  )}
                </div>

                {/* Input */}
                <div className="relative mb-3">
                  <input
                    type="number"
                    min="0"
                    max="480"
                    value={value}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className="w-full px-3 py-2 text-center text-lg font-medium rounded-lg bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1"
                    style={{
                      border: '1px solid var(--border)',
                      color: value > 0 ? 'var(--foreground)' : 'var(--muted)',
                    }}
                  />
                </div>

                {/* Capacity Bar */}
                <CapacityBar value={value} />

                {/* Time Display */}
                <p className="text-xs text-center text-gray-500 mt-2">
                  {value > 0 ? formatTime(value) : 'No study time'}
                </p>
              </div>
            );
          })}
        </div>

        {/* Quick presets */}
        <div className="mt-6 pt-6" style={{ borderTop: '1px solid var(--border)' }}>
          <p className="text-sm text-gray-500 mb-3">Quick presets:</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setLocalAvailability({
                  monday: 60,
                  tuesday: 60,
                  wednesday: 60,
                  thursday: 60,
                  friday: 60,
                  saturday: 0,
                  sunday: 0,
                });
                setHasChanges(true);
              }}
              className="px-3 py-1.5 text-sm rounded-lg transition-colors hover:bg-gray-100"
              style={{ border: '1px solid var(--border)' }}
            >
              1h weekdays
            </button>
            <button
              onClick={() => {
                setLocalAvailability({
                  monday: 120,
                  tuesday: 120,
                  wednesday: 120,
                  thursday: 120,
                  friday: 120,
                  saturday: 0,
                  sunday: 0,
                });
                setHasChanges(true);
              }}
              className="px-3 py-1.5 text-sm rounded-lg transition-colors hover:bg-gray-100"
              style={{ border: '1px solid var(--border)' }}
            >
              2h weekdays
            </button>
            <button
              onClick={() => {
                setLocalAvailability({
                  monday: 60,
                  tuesday: 60,
                  wednesday: 60,
                  thursday: 60,
                  friday: 60,
                  saturday: 120,
                  sunday: 120,
                });
                setHasChanges(true);
              }}
              className="px-3 py-1.5 text-sm rounded-lg transition-colors hover:bg-gray-100"
              style={{ border: '1px solid var(--border)' }}
            >
              1h weekdays + 2h weekends
            </button>
            <button
              onClick={() => {
                setLocalAvailability({
                  monday: 0,
                  tuesday: 0,
                  wednesday: 0,
                  thursday: 0,
                  friday: 0,
                  saturday: 0,
                  sunday: 0,
                });
                setHasChanges(true);
              }}
              className="px-3 py-1.5 text-sm rounded-lg transition-colors hover:bg-gray-100 text-gray-500"
              style={{ border: '1px solid var(--border)' }}
            >
              Clear all
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
