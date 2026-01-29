'use client';

import { useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { PlanDay, Task, StudyBlock } from '@/types';
import { formatDate, addDays, getDayOfWeek, isToday, parseDate } from '@/lib/dateUtils';
import { DifficultyDots } from './ui/DifficultyDots';

interface BlockTooltipProps {
  block: StudyBlock;
  task: Task | undefined;
  position: { x: number; y: number };
}

function BlockTooltip({ block, task, position }: BlockTooltipProps) {
  if (!task) return null;

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  return (
    <div
      className="fixed z-50 bg-gray-900 text-white text-sm rounded-lg px-3 py-2 shadow-lg pointer-events-none"
      style={{
        left: position.x,
        top: position.y - 10,
        transform: 'translate(-50%, -100%)',
        maxWidth: '200px',
      }}
    >
      <p className="font-medium">{task.title}</p>
      {task.course && <p className="text-gray-300 text-xs">{task.course}</p>}
      <div className="flex items-center gap-2 mt-1 text-xs text-gray-300">
        <span>Due: {task.dueDate}</span>
        <span>{formatTime(task.estimatedMinutes - task.completedMinutes)} left</span>
      </div>
    </div>
  );
}

export function CalendarGrid() {
  const { plan, tasks, markBlockCompleted } = useApp();
  const [tooltip, setTooltip] = useState<{
    block: StudyBlock;
    task: Task | undefined;
    position: { x: number; y: number };
  } | null>(null);

  // Generate week starting from today
  const weekDays = useMemo(() => {
    const today = new Date();
    const days = [];

    // Find Monday of current week
    const dayOfWeek = today.getDay();
    const monday = addDays(today, dayOfWeek === 0 ? -6 : 1 - dayOfWeek);

    for (let i = 0; i < 7; i++) {
      const date = addDays(monday, i);
      days.push({
        date: formatDate(date),
        dayName: getDayOfWeek(date),
        dayNumber: date.getDate(),
        isToday: isToday(formatDate(date)),
        month: date.toLocaleString('default', { month: 'short' }),
      });
    }

    return days;
  }, []);

  // Group plan days by date
  const planByDate = useMemo(() => {
    const map = new Map<string, PlanDay>();
    plan?.days.forEach((day) => {
      map.set(day.date, day);
    });
    return map;
  }, [plan]);

  const handleMouseEnter = (
    e: React.MouseEvent,
    block: StudyBlock,
    task: Task | undefined
  ) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setTooltip({
      block,
      task,
      position: {
        x: rect.left + rect.width / 2,
        y: rect.top,
      },
    });
  };

  const handleMouseLeave = () => {
    setTooltip(null);
  };

  const getTaskColor = (task: Task | undefined) => {
    if (!task) return 'var(--border)';
    // Use difficulty to influence shade
    const shades = [
      'var(--heat-1)',
      'var(--heat-2)',
      'var(--heat-3)',
      'var(--heat-4)',
      'var(--heat-5)',
    ];
    return shades[task.difficulty - 1] || shades[2];
  };

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day) => (
          <div
            key={day.date}
            className={`text-center py-2 rounded-lg ${
              day.isToday ? 'bg-white' : ''
            }`}
            style={
              day.isToday
                ? {
                    boxShadow: 'var(--shadow)',
                    border: '1px solid var(--accent)',
                  }
                : undefined
            }
          >
            <p className="text-xs text-gray-500 uppercase">
              {day.dayName.slice(0, 3)}
            </p>
            <p
              className={`text-lg font-semibold mt-0.5 ${
                day.isToday ? 'text-emerald-600' : 'text-gray-900'
              }`}
            >
              {day.dayNumber}
            </p>
            <p className="text-xs text-gray-400">{day.month}</p>
          </div>
        ))}
      </div>

      {/* Calendar Body */}
      <div
        className="grid grid-cols-7 gap-2 min-h-[400px]"
        style={{ alignItems: 'start' }}
      >
        {weekDays.map((day) => {
          const dayPlan = planByDate.get(day.date);
          const blocks = dayPlan?.blocks || [];

          return (
            <div
              key={day.date}
              className={`rounded-xl p-2 min-h-[350px] ${
                day.isToday ? 'bg-emerald-50/50' : 'bg-white'
              }`}
              style={{
                boxShadow: 'var(--shadow-sm)',
                border: `1px solid ${day.isToday ? 'var(--accent)' : 'var(--border)'}`,
              }}
            >
              {blocks.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <p className="text-xs text-gray-400">No blocks</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {blocks.map((block, index) => {
                    const task = tasks.find((t) => t.id === block.taskId);

                    return (
                      <div
                        key={`${block.taskId}-${index}`}
                        className={`
                          relative p-2 rounded-lg cursor-pointer transition-all
                          ${block.completed ? 'opacity-50' : 'hover:shadow-md'}
                        `}
                        style={{
                          backgroundColor: block.completed
                            ? 'var(--border)'
                            : getTaskColor(task),
                          borderLeft: `3px solid ${
                            block.completed ? 'var(--muted)' : 'var(--accent)'
                          }`,
                        }}
                        onMouseEnter={(e) => handleMouseEnter(e, block, task)}
                        onMouseLeave={handleMouseLeave}
                        onClick={() =>
                          markBlockCompleted(day.date, index, !block.completed)
                        }
                      >
                        {/* Checkbox */}
                        <div className="flex items-start gap-2">
                          <div
                            className={`
                              w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center mt-0.5
                              ${block.completed ? 'bg-emerald-600 border-emerald-600' : 'border-gray-400 bg-white'}
                            `}
                          >
                            {block.completed && (
                              <svg
                                className="w-3 h-3 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={3}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-xs font-medium truncate ${
                                block.completed
                                  ? 'line-through text-gray-500'
                                  : 'text-gray-800'
                              }`}
                            >
                              {task?.title || 'Unknown'}
                            </p>
                            <div className="flex items-center gap-1 mt-1">
                              <span className="text-xs text-gray-600">
                                {block.minutes}m
                              </span>
                              {task && (
                                <DifficultyDots level={task.difficulty} size="sm" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <BlockTooltip
          block={tooltip.block}
          task={tooltip.task}
          position={tooltip.position}
        />
      )}
    </div>
  );
}
