'use client';

import { useMemo } from 'react';
import { addDays, formatDate, getDayOfWeek, formatDisplayDate } from '@/lib/dateUtils';
import { WeeklyAvailability, GeneratedPlan } from '@/types';

interface HeatStripProps {
  plan: GeneratedPlan | null;
  availability: WeeklyAvailability;
  startDate?: Date;
}

function getHeatLevel(planned: number, available: number): number {
  if (available === 0) return 0;
  const ratio = planned / available;
  if (ratio === 0) return 0;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  if (ratio <= 1) return 4;
  return 5; // overflow
}

function getHeatColor(level: number): string {
  const colors: Record<number, string> = {
    0: 'var(--heat-0)',
    1: 'var(--heat-1)',
    2: 'var(--heat-2)',
    3: 'var(--heat-3)',
    4: 'var(--heat-4)',
    5: 'var(--heat-overflow)',
  };
  return colors[level] || colors[0];
}

export function HeatStrip({ plan, availability, startDate }: HeatStripProps) {
  const days = useMemo(() => {
    const start = startDate || new Date();
    const result = [];

    for (let i = 0; i < 7; i++) {
      const date = addDays(start, i);
      const dateStr = formatDate(date);
      const dayOfWeek = getDayOfWeek(date);
      const available = availability[dayOfWeek];

      const dayPlan = plan?.days.find((d) => d.date === dateStr);
      const planned = dayPlan?.blocks.reduce((sum, b) => sum + b.minutes, 0) || 0;

      result.push({
        date: dateStr,
        dayOfWeek,
        dayLabel: formatDisplayDate(dateStr).split(',')[0], // Just the day name
        planned,
        available,
        heatLevel: getHeatLevel(planned, available),
      });
    }

    return result;
  }, [plan, availability, startDate]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          7-Day Workload
        </span>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <span>Low</span>
          <div className="flex gap-0.5">
            {[0, 1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: getHeatColor(level) }}
              />
            ))}
          </div>
          <span>High</span>
        </div>
      </div>

      <div className="flex gap-1">
        {days.map((day) => (
          <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-xs text-gray-500">
              {day.dayLabel.slice(0, 3)}
            </span>
            <div
              className="w-full h-8 rounded-md transition-colors cursor-default"
              style={{ backgroundColor: getHeatColor(day.heatLevel) }}
              title={`${day.dayLabel}: ${day.planned}/${day.available} min`}
            />
            <span className="text-xs text-gray-400">
              {day.planned > 0 ? `${day.planned}m` : '-'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
