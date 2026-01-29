'use client';

import { useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { calculateTotalMinutes, calculateWeeklyAvailability } from '@/lib/scheduler';
import { Card } from './ui/Card';
import { WorkloadBar } from './ui/WorkloadBar';
import { HeatStrip } from './ui/HeatStrip';

export function DashboardStats() {
  const { tasks, availability, plan, isHydrated } = useApp();

  const stats = useMemo(() => {
    const { total, completed, remaining } = calculateTotalMinutes(tasks);
    const weeklyMinutes = calculateWeeklyAvailability(availability);
    const completedTasks = tasks.filter(
      (t) => t.completedMinutes >= t.estimatedMinutes
    ).length;

    // Calculate this week's planned minutes from the plan
    const thisWeekPlanned = plan?.days.reduce((sum, day) => {
      return sum + day.blocks.reduce((blockSum, b) => blockSum + b.minutes, 0);
    }, 0) || 0;

    return {
      totalTasks: tasks.length,
      completedTasks,
      totalMinutes: total,
      completedMinutes: completed,
      remainingMinutes: remaining,
      weeklyAvailable: weeklyMinutes,
      weeklyPlanned: thisWeekPlanned,
    };
  }, [tasks, availability, plan]);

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
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Tasks
          </p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">
            {stats.completedTasks}
            <span className="text-base font-normal text-gray-400">
              /{stats.totalTasks}
            </span>
          </p>
          <p className="text-xs text-gray-500 mt-1">completed</p>
        </Card>

        <Card padding="sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Time Done
          </p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">
            {formatTime(stats.completedMinutes)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            of {formatTime(stats.totalMinutes)}
          </p>
        </Card>

        <Card padding="sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Remaining
          </p>
          <p
            className="text-2xl font-semibold mt-1"
            style={{ color: stats.remainingMinutes > 0 ? 'var(--accent)' : 'var(--muted)' }}
          >
            {formatTime(stats.remainingMinutes)}
          </p>
          <p className="text-xs text-gray-500 mt-1">to complete</p>
        </Card>

        <Card padding="sm">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Weekly Cap
          </p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">
            {formatTime(stats.weeklyAvailable)}
          </p>
          <p className="text-xs text-gray-500 mt-1">available</p>
        </Card>
      </div>

      {/* Workload Bar */}
      <Card>
        <WorkloadBar
          planned={stats.weeklyPlanned}
          available={stats.weeklyAvailable}
          label="This Week's Workload"
        />
      </Card>

      {/* Heat Strip */}
      <Card>
        <HeatStrip plan={plan} availability={availability} />
      </Card>
    </div>
  );
}
