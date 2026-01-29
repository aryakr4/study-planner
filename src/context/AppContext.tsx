'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AppState, Task, WeeklyAvailability, GeneratedPlan } from '@/types';
import { DEFAULT_STATE, STORAGE_KEY, loadState, saveState, exportState, importState } from '@/lib/storage';
import { generateStudyPlan } from '@/lib/scheduler';
import { getToday, generateId } from '@/lib/dateUtils';

interface AppContextType extends AppState {
  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'completedMinutes'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeBlock: (taskId: string, minutes: number) => void;

  // Availability actions
  setAvailability: (availability: WeeklyAvailability) => void;

  // Plan actions
  generatePlan: () => void;
  markBlockCompleted: (date: string, blockIndex: number, completed: boolean) => void;

  // Export/Import
  exportData: () => string;
  importData: (json: string) => boolean;

  // State
  isHydrated: boolean;
  courses: string[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    setIsHydrated(true);
  }, []);

  // Save to localStorage whenever state changes (after hydration)
  useEffect(() => {
    if (isHydrated) {
      saveState(state);
    }
  }, [state, isHydrated]);

  // Get unique courses from tasks
  const courses = React.useMemo(() => {
    const courseSet = new Set(state.tasks.map((t) => t.course).filter(Boolean));
    return Array.from(courseSet).sort();
  }, [state.tasks]);

  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'completedMinutes'>) => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      completedMinutes: 0,
    };
    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, newTask],
    }));
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === id ? { ...task, ...updates } : task
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== id),
    }));
  }, []);

  const completeBlock = useCallback((taskId: string, minutes: number) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completedMinutes: Math.min(
                task.completedMinutes + minutes,
                task.estimatedMinutes
              ),
            }
          : task
      ),
    }));
  }, []);

  const setAvailability = useCallback((availability: WeeklyAvailability) => {
    setState((prev) => ({
      ...prev,
      availability,
    }));
  }, []);

  const generatePlan = useCallback(() => {
    const plan = generateStudyPlan(state.tasks, state.availability, getToday());
    setState((prev) => ({
      ...prev,
      plan,
    }));
  }, [state.tasks, state.availability]);

  const markBlockCompleted = useCallback(
    (date: string, blockIndex: number, completed: boolean) => {
      setState((prev) => {
        if (!prev.plan) return prev;

        const dayIndex = prev.plan.days.findIndex((d) => d.date === date);
        if (dayIndex === -1) return prev;

        const block = prev.plan.days[dayIndex].blocks[blockIndex];
        if (!block) return prev;

        // Update the block completion status
        const newDays = [...prev.plan.days];
        newDays[dayIndex] = {
          ...newDays[dayIndex],
          blocks: newDays[dayIndex].blocks.map((b, i) =>
            i === blockIndex ? { ...b, completed } : b
          ),
        };

        // Also update the task's completed minutes if marking as complete
        let newTasks = prev.tasks;
        if (completed && !block.completed) {
          newTasks = prev.tasks.map((task) =>
            task.id === block.taskId
              ? {
                  ...task,
                  completedMinutes: Math.min(
                    task.completedMinutes + block.minutes,
                    task.estimatedMinutes
                  ),
                }
              : task
          );
        } else if (!completed && block.completed) {
          // Unmarking as complete - subtract the minutes
          newTasks = prev.tasks.map((task) =>
            task.id === block.taskId
              ? {
                  ...task,
                  completedMinutes: Math.max(
                    task.completedMinutes - block.minutes,
                    0
                  ),
                }
              : task
          );
        }

        return {
          ...prev,
          tasks: newTasks,
          plan: {
            ...prev.plan,
            days: newDays,
          },
        };
      });
    },
    []
  );

  const exportData = useCallback(() => {
    return exportState(state);
  }, [state]);

  const importData = useCallback((json: string) => {
    const imported = importState(json);
    if (imported) {
      setState(imported);
      return true;
    }
    return false;
  }, []);

  const value: AppContextType = {
    ...state,
    addTask,
    updateTask,
    deleteTask,
    completeBlock,
    setAvailability,
    generatePlan,
    markBlockCompleted,
    exportData,
    importData,
    isHydrated,
    courses,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
