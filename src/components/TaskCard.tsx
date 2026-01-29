'use client';

import { Task } from '@/types';
import { formatDisplayDate, isPast, getToday, parseDate, daysBetween } from '@/lib/dateUtils';
import { DifficultyDots } from './ui/DifficultyDots';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const remainingMinutes = task.estimatedMinutes - task.completedMinutes;
  const progress = (task.completedMinutes / task.estimatedMinutes) * 100;
  const isOverdue = isPast(task.dueDate) && remainingMinutes > 0;
  const isCompleted = remainingMinutes <= 0;

  const today = getToday();
  const daysUntilDue = daysBetween(parseDate(today), parseDate(task.dueDate));

  const getDueBadgeStyle = () => {
    if (isOverdue) {
      return { backgroundColor: '#FEE2E2', color: '#DC2626' };
    }
    if (daysUntilDue <= 1) {
      return { backgroundColor: '#FEF3C7', color: '#D97706' };
    }
    if (daysUntilDue <= 3) {
      return { backgroundColor: '#FEF9C3', color: '#CA8A04' };
    }
    return { backgroundColor: 'var(--accent-light)', color: 'var(--accent)' };
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  return (
    <div
      className={`bg-white rounded-xl p-4 transition-all hover:shadow-md ${
        isCompleted ? 'opacity-60' : ''
      }`}
      style={{
        boxShadow: 'var(--shadow)',
        border: `1px solid ${isOverdue ? '#FCA5A5' : 'var(--border)'}`,
      }}
    >
      <div className="flex items-start gap-4">
        {/* Progress indicator */}
        <div className="relative flex-shrink-0">
          <svg className="w-12 h-12 transform -rotate-90">
            <circle
              cx="24"
              cy="24"
              r="20"
              stroke="var(--border)"
              strokeWidth="4"
              fill="none"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              stroke={isCompleted ? 'var(--accent)' : 'var(--accent)'}
              strokeWidth="4"
              fill="none"
              strokeDasharray={`${(progress / 100) * 125.6} 125.6`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-gray-600">
            {Math.round(progress)}%
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3
                className={`font-medium text-gray-900 ${
                  isCompleted ? 'line-through text-gray-500' : ''
                }`}
              >
                {task.title}
              </h3>
              {task.course && (
                <span
                  className="inline-block mt-1 px-2 py-0.5 text-xs rounded-full"
                  style={{
                    backgroundColor: 'var(--accent-light)',
                    color: 'var(--accent)',
                  }}
                >
                  {task.course}
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(task)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Edit"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
            <div
              className="px-2 py-1 rounded text-xs font-medium"
              style={getDueBadgeStyle()}
            >
              {isOverdue
                ? 'Overdue'
                : daysUntilDue === 0
                ? 'Due today'
                : daysUntilDue === 1
                ? 'Due tomorrow'
                : formatDisplayDate(task.dueDate)}
            </div>

            <div className="flex items-center gap-1.5 text-gray-500">
              <svg
                className="w-4 h-4"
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
              <span>
                {formatTime(remainingMinutes)} left
              </span>
            </div>

            <DifficultyDots level={task.difficulty} size="md" />
          </div>

          {task.notes && (
            <p className="mt-2 text-sm text-gray-500 line-clamp-1">{task.notes}</p>
          )}
        </div>
      </div>
    </div>
  );
}
