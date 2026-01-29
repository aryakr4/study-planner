'use client';

import { useState, useMemo } from 'react';
import { Task } from '@/types';
import { useApp } from '@/context/AppContext';
import { TaskCard } from './TaskCard';
import { TaskForm } from './TaskForm';
import { Button } from './ui/Button';

export function TaskList() {
  const { tasks, deleteTask, courses } = useApp();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [courseFilter, setCourseFilter] = useState('');
  const [sortBy, setSortBy] = useState<'due' | 'remaining'>('due');

  const filteredTasks = useMemo(() => {
    let filtered = [...tasks];

    if (courseFilter) {
      filtered = filtered.filter((t) => t.course === courseFilter);
    }

    // Sort
    return filtered.sort((a, b) => {
      if (sortBy === 'due') {
        if (a.dueDate !== b.dueDate) {
          return a.dueDate < b.dueDate ? -1 : 1;
        }
        const aRemaining = a.estimatedMinutes - a.completedMinutes;
        const bRemaining = b.estimatedMinutes - b.completedMinutes;
        return bRemaining - aRemaining;
      } else {
        const aRemaining = a.estimatedMinutes - a.completedMinutes;
        const bRemaining = b.estimatedMinutes - b.completedMinutes;
        return bRemaining - aRemaining;
      }
    });
  }, [tasks, courseFilter, sortBy]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
    }
  };

  const incompleteTasks = filteredTasks.filter(
    (t) => t.completedMinutes < t.estimatedMinutes
  );
  const completedTasks = filteredTasks.filter(
    (t) => t.completedMinutes >= t.estimatedMinutes
  );

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          {courses.length > 0 && (
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="px-4 py-2 text-sm rounded-lg bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1"
              style={{
                border: '1px solid var(--border)',
                color: courseFilter ? 'var(--foreground)' : 'var(--muted)',
              }}
            >
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'due' | 'remaining')}
            className="px-4 py-2 text-sm rounded-lg bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1"
            style={{ border: '1px solid var(--border)' }}
          >
            <option value="due">Sort by due date</option>
            <option value="remaining">Sort by time remaining</option>
          </select>
        </div>

        <Button onClick={() => setShowAddForm(true)}>
          <svg
            className="w-4 h-4 mr-2"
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
          Add Task
        </Button>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div
          className="text-center py-16 rounded-xl"
          style={{
            backgroundColor: 'white',
            boxShadow: 'var(--shadow)',
            border: '1px solid var(--border)',
          }}
        >
          <div
            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No tasks yet</h3>
          <p className="text-gray-500 mb-4">
            {courseFilter
              ? 'No tasks found for this course.'
              : 'Add your first task to get started!'}
          </p>
          <Button onClick={() => setShowAddForm(true)}>Add Task</Button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Incomplete Tasks */}
          {incompleteTasks.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                In Progress ({incompleteTasks.length})
              </h3>
              <div className="space-y-3">
                {incompleteTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={setEditingTask}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Completed Tasks */}
          {completedTasks.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                Completed ({completedTasks.length})
              </h3>
              <div className="space-y-3">
                {completedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={setEditingTask}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {(showAddForm || editingTask) && (
        <TaskForm
          task={editingTask || undefined}
          onClose={() => {
            setShowAddForm(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
}
