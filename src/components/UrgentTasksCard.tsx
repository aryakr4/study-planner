'use client';

import { useMemo } from 'react';
import { Task } from '@/types';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader } from './ui/Card';
import { DifficultyDots } from './ui/DifficultyDots';
import { formatDisplayDate, getToday, parseDate, daysBetween } from '@/lib/dateUtils';

interface UrgentTask extends Task {
  urgency: number;
  daysUntilDue: number;
  remainingMinutes: number;
}

export function UrgentTasksCard() {
  const { tasks } = useApp();
  const today = getToday();

  const urgentTasks = useMemo(() => {
    const todayDate = parseDate(today);

    return tasks
      .filter((task) => {
        const remaining = task.estimatedMinutes - task.completedMinutes;
        return remaining > 0 && task.dueDate >= today;
      })
      .map((task): UrgentTask => {
        const remaining = task.estimatedMinutes - task.completedMinutes;
        const daysUntilDue = daysBetween(todayDate, parseDate(task.dueDate));
        const urgency = (remaining * task.difficulty) / Math.max(1, daysUntilDue);
        return {
          ...task,
          urgency,
          daysUntilDue,
          remainingMinutes: remaining,
        };
      })
      .sort((a, b) => b.urgency - a.urgency)
      .slice(0, 3);
  }, [tasks, today]);

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const getDueBadgeStyle = (daysUntilDue: number) => {
    if (daysUntilDue <= 1) {
      return { backgroundColor: '#FEE2E2', color: '#DC2626' }; // red
    }
    if (daysUntilDue <= 3) {
      return { backgroundColor: '#FEF3C7', color: '#D97706' }; // amber
    }
    return { backgroundColor: 'var(--accent-light)', color: 'var(--accent)' };
  };

  if (urgentTasks.length === 0) {
    return (
      <Card>
        <CardHeader title="Urgent Tasks" subtitle="Your most pressing work" />
        <div className="text-center py-6">
          <div
            className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-light)' }}
          >
            <svg
              className="w-6 h-6"
              style={{ color: 'var(--accent)' }}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <p className="text-gray-500 text-sm">No urgent tasks</p>
          <p className="text-gray-400 text-xs mt-1">You&apos;re all caught up!</p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Urgent Tasks" subtitle="Your most pressing work" />
      <div className="space-y-3">
        {urgentTasks.map((task, index) => (
          <div
            key={task.id}
            className="flex items-center gap-4 p-3 rounded-lg transition-colors hover:bg-gray-50"
            style={{ borderLeft: `3px solid var(--accent)` }}
          >
            {/* Rank */}
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium"
              style={{
                backgroundColor: 'var(--accent-light)',
                color: 'var(--accent)',
              }}
            >
              {index + 1}
            </div>

            {/* Task Info */}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{task.title}</p>
              <div className="flex items-center gap-3 mt-1">
                <DifficultyDots level={task.difficulty} />
                <span className="text-xs text-gray-500">
                  {formatTime(task.remainingMinutes)} left
                </span>
              </div>
            </div>

            {/* Due Badge */}
            <div
              className="px-2 py-1 rounded text-xs font-medium whitespace-nowrap"
              style={getDueBadgeStyle(task.daysUntilDue)}
            >
              {task.daysUntilDue === 0
                ? 'Today'
                : task.daysUntilDue === 1
                ? 'Tomorrow'
                : `${task.daysUntilDue}d left`}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
