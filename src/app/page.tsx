'use client';

import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { DashboardStats } from '@/components/DashboardStats';
import { UrgentTasksCard } from '@/components/UrgentTasksCard';
import { ExportImport } from '@/components/ExportImport';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function Dashboard() {
  const { generatePlan, plan, tasks, isHydrated } = useApp();

  const hasIncompleteTasks = tasks.some(
    (t) => t.completedMinutes < t.estimatedMinutes
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Your study overview at a glance</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/tasks">
            <Button variant="secondary">Add Task</Button>
          </Link>
          <Button
            onClick={generatePlan}
            disabled={!isHydrated || !hasIncompleteTasks}
            size="lg"
          >
            {plan ? 'Regenerate Plan' : 'Generate Plan'}
          </Button>
        </div>
      </div>

      {/* Plan Warnings */}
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

      {/* Stats and Visualizations */}
      <DashboardStats />

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Urgent Tasks */}
        <UrgentTasksCard />

        {/* Quick Actions */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="space-y-3">
            <Link
              href="/tasks"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-light)' }}
              >
                <svg
                  className="w-5 h-5"
                  style={{ color: 'var(--accent)' }}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 group-hover:text-gray-700">
                  Add New Task
                </p>
                <p className="text-sm text-gray-500">Create a study task</p>
              </div>
              <svg
                className="w-5 h-5 text-gray-400 group-hover:text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>

            <Link
              href="/availability"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-light)' }}
              >
                <svg
                  className="w-5 h-5"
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
              <div className="flex-1">
                <p className="font-medium text-gray-900 group-hover:text-gray-700">
                  Set Availability
                </p>
                <p className="text-sm text-gray-500">Configure study hours</p>
              </div>
              <svg
                className="w-5 h-5 text-gray-400 group-hover:text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>

            <Link
              href="/plan"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-light)' }}
              >
                <svg
                  className="w-5 h-5"
                  style={{ color: 'var(--accent)' }}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 group-hover:text-gray-700">
                  View Full Plan
                </p>
                <p className="text-sm text-gray-500">See your calendar</p>
              </div>
              <svg
                className="w-5 h-5 text-gray-400 group-hover:text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>
        </Card>
      </div>

      {/* Export/Import */}
      <ExportImport />
    </div>
  );
}
