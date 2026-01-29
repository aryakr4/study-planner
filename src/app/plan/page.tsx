'use client';

import { useApp } from '@/context/AppContext';
import { CalendarGrid } from '@/components/CalendarGrid';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function PlanPage() {
  const { plan, generatePlan, tasks, isHydrated } = useApp();

  const hasIncompleteTasks = tasks.some(
    (t) => t.completedMinutes < t.estimatedMinutes
  );

  const totalBlocks = plan?.days.reduce((sum, day) => sum + day.blocks.length, 0) || 0;
  const completedBlocks = plan?.days.reduce(
    (sum, day) => sum + day.blocks.filter((b) => b.completed).length,
    0
  ) || 0;
  const totalMinutes = plan?.days.reduce(
    (sum, day) => sum + day.blocks.reduce((s, b) => s + b.minutes, 0),
    0
  ) || 0;

  if (!isHydrated) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Study Plan</h1>
          <p className="text-gray-500 mt-1">Your weekly study calendar</p>
        </div>
        <Card>
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Study Plan</h1>
          <p className="text-gray-500 mt-1">Your weekly study calendar</p>
        </div>
        <Button
          onClick={generatePlan}
          disabled={!hasIncompleteTasks}
          size="lg"
        >
          {plan ? 'Regenerate Plan' : 'Generate Plan'}
        </Button>
      </div>

      {/* Warnings */}
      {plan && plan.warnings.length > 0 && (
        <Card className="border-l-4" style={{ borderLeftColor: '#F59E0B' }}>
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <h3 className="text-sm font-medium text-amber-800">
                Scheduling Warnings
              </h3>
              <ul className="mt-1 text-sm text-amber-700 space-y-0.5">
                {plan.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Stats */}
      {plan && (
        <div className="grid grid-cols-3 gap-4">
          <Card padding="sm">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Total Blocks
            </p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">
              {completedBlocks}
              <span className="text-base font-normal text-gray-400">
                /{totalBlocks}
              </span>
            </p>
          </Card>
          <Card padding="sm">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Scheduled Time
            </p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">
              {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
            </p>
          </Card>
          <Card padding="sm">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Generated
            </p>
            <p className="text-sm font-medium text-gray-700 mt-2">
              {new Date(plan.generatedAt).toLocaleDateString()}
            </p>
          </Card>
        </div>
      )}

      {/* Calendar or Empty State */}
      {!plan ? (
        <Card>
          <div className="text-center py-16">
            <div
              className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-light)' }}
            >
              <svg
                className="w-10 h-10"
                style={{ color: 'var(--accent)' }}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No Plan Generated
            </h2>
            <p className="text-gray-500 max-w-sm mx-auto mb-6">
              {tasks.length === 0
                ? 'Add some tasks first, then generate a study plan.'
                : hasIncompleteTasks
                ? 'Click the button above to create your personalized study schedule.'
                : 'All tasks are completed! Add new tasks to generate a plan.'}
            </p>
            {hasIncompleteTasks && (
              <Button onClick={generatePlan} size="lg">
                Generate Plan
              </Button>
            )}
          </div>
        </Card>
      ) : plan.days.length === 0 ? (
        <Card>
          <div className="text-center py-16">
            <div
              className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ backgroundColor: '#FEF3C7' }}
            >
              <svg
                className="w-10 h-10 text-amber-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No Study Blocks Scheduled
            </h2>
            <p className="text-gray-500 max-w-sm mx-auto">
              No tasks could be scheduled. Check your availability settings and
              make sure task due dates are in the future.
            </p>
          </div>
        </Card>
      ) : (
        <CalendarGrid />
      )}

      {/* Legend */}
      {plan && plan.days.length > 0 && (
        <Card padding="sm">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: 'var(--heat-2)' }}
              />
              <span className="text-gray-600">Scheduled block</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: 'var(--border)' }}
              />
              <span className="text-gray-600">Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded border-2"
                style={{ borderColor: 'var(--accent)' }}
              />
              <span className="text-gray-600">Today</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
