'use client';

import { useState, useEffect } from 'react';
import { Task } from '@/types';
import { useApp } from '@/context/AppContext';
import { getToday } from '@/lib/dateUtils';
import { Button } from './ui/Button';

interface TaskFormProps {
  task?: Task;
  onClose: () => void;
}

export function TaskForm({ task, onClose }: TaskFormProps) {
  const { addTask, updateTask, courses } = useApp();
  const isEditing = !!task;

  const [title, setTitle] = useState(task?.title || '');
  const [course, setCourse] = useState(task?.course || '');
  const [dueDate, setDueDate] = useState(task?.dueDate || '');
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    task?.estimatedMinutes?.toString() || ''
  );
  const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 4 | 5>(
    task?.difficulty || 3
  );
  const [notes, setNotes] = useState(task?.notes || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCourseSuggestions, setShowCourseSuggestions] = useState(false);

  const filteredCourses = courses.filter(
    (c) => c.toLowerCase().includes(course.toLowerCase()) && c !== course
  );

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!dueDate) {
      newErrors.dueDate = 'Due date is required';
    } else if (dueDate < getToday()) {
      newErrors.dueDate = 'Due date must be today or later';
    }

    const minutes = parseInt(estimatedMinutes);
    if (!estimatedMinutes || isNaN(minutes) || minutes <= 0) {
      newErrors.estimatedMinutes = 'Estimated time must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const taskData = {
      title: title.trim(),
      course: course.trim(),
      dueDate,
      estimatedMinutes: parseInt(estimatedMinutes),
      difficulty,
      notes: notes.trim(),
    };

    if (isEditing && task) {
      updateTask(task.id, taskData);
    } else {
      addTask(taskData);
    }

    onClose();
  };

  const inputStyles = `
    w-full px-4 py-2.5 rounded-lg text-sm
    bg-white border transition-colors
    focus:outline-none focus:ring-2 focus:ring-offset-1
  `;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
        style={{ boxShadow: 'var(--shadow-md)' }}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {isEditing ? 'Edit Task' : 'New Task'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputStyles}
                style={{
                  borderColor: errors.title ? '#DC2626' : 'var(--border)',
                }}
                placeholder="e.g., Read Chapter 5"
                autoFocus
              />
              {errors.title && (
                <p className="mt-1.5 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Course */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Course
              </label>
              <input
                type="text"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setShowCourseSuggestions(true);
                }}
                onFocus={() => setShowCourseSuggestions(true)}
                onBlur={() => setTimeout(() => setShowCourseSuggestions(false), 200)}
                className={inputStyles}
                style={{ borderColor: 'var(--border)' }}
                placeholder="e.g., Math 101"
              />
              {showCourseSuggestions && filteredCourses.length > 0 && (
                <ul
                  className="absolute z-10 w-full mt-1 bg-white rounded-lg overflow-hidden max-h-40 overflow-y-auto"
                  style={{
                    boxShadow: 'var(--shadow-md)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {filteredCourses.map((c) => (
                    <li
                      key={c}
                      className="px-4 py-2 cursor-pointer hover:bg-gray-50 text-sm"
                      onClick={() => {
                        setCourse(c);
                        setShowCourseSuggestions(false);
                      }}
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Due Date & Estimated Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Due Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  min={getToday()}
                  className={inputStyles}
                  style={{
                    borderColor: errors.dueDate ? '#DC2626' : 'var(--border)',
                  }}
                />
                {errors.dueDate && (
                  <p className="mt-1.5 text-sm text-red-600">{errors.dueDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Estimated Time <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(e.target.value)}
                    min="1"
                    className={inputStyles}
                    style={{
                      borderColor: errors.estimatedMinutes
                        ? '#DC2626'
                        : 'var(--border)',
                      paddingRight: '3rem',
                    }}
                    placeholder="60"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                    min
                  </span>
                </div>
                {errors.estimatedMinutes && (
                  <p className="mt-1.5 text-sm text-red-600">
                    {errors.estimatedMinutes}
                  </p>
                )}
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty
              </label>
              <div className="flex gap-2">
                {([1, 2, 3, 4, 5] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`
                      flex-1 py-2.5 rounded-lg text-sm font-medium transition-all
                      ${difficulty === level ? 'text-white' : 'text-gray-600 hover:bg-gray-100'}
                    `}
                    style={{
                      backgroundColor:
                        difficulty === level ? 'var(--accent)' : 'transparent',
                      border:
                        difficulty === level
                          ? '1px solid var(--accent)'
                          : '1px solid var(--border)',
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-1.5 text-xs text-gray-400">
                <span>Easy</span>
                <span>Hard</span>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className={inputStyles}
                style={{ borderColor: 'var(--border)', resize: 'none' }}
                placeholder="Optional notes..."
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                {isEditing ? 'Save Changes' : 'Add Task'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
