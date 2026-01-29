import { Task, WeeklyAvailability, GeneratedPlan, PlanDay, StudyBlock } from '@/types';
import { parseDate, addDays, daysBetween, getDayOfWeek, formatDate } from './dateUtils';

const DEFAULT_BLOCK_SIZE = 25; // Pomodoro
const MIN_BLOCK_SIZE = 15;

interface TaskWithRemaining extends Task {
  remainingMinutes: number;
}

export function generateStudyPlan(
  tasks: Task[],
  availability: WeeklyAvailability,
  todayStr: string
): GeneratedPlan {
  const today = parseDate(todayStr);
  const warnings: string[] = [];
  const days: PlanDay[] = [];

  // Filter tasks with remaining time and due date in the future
  const eligibleTasks: TaskWithRemaining[] = tasks
    .filter((task) => {
      const remaining = task.estimatedMinutes - task.completedMinutes;
      // Due date must be > today (we exclude the due date itself)
      return remaining > 0 && task.dueDate > todayStr;
    })
    .map((task) => ({
      ...task,
      remainingMinutes: task.estimatedMinutes - task.completedMinutes,
    }));

  if (eligibleTasks.length === 0) {
    return { generatedAt: new Date().toISOString(), days: [], warnings: [] };
  }

  // Find the latest due date
  const maxDueDate = eligibleTasks.reduce((max, task) => {
    return task.dueDate > max ? task.dueDate : max;
  }, todayStr);

  // Track remaining minutes per task
  const taskRemaining = new Map<string, number>();
  eligibleTasks.forEach((task) => {
    taskRemaining.set(task.id, task.remainingMinutes);
  });

  // Iterate through each day from today to maxDueDate - 1
  let currentDate = today;
  const endDate = parseDate(maxDueDate);

  while (currentDate < endDate) {
    const currentDateStr = formatDate(currentDate);
    const dayOfWeek = getDayOfWeek(currentDate);
    let availableMinutes = availability[dayOfWeek];

    if (availableMinutes > 0) {
      const blocks: StudyBlock[] = [];

      // Get tasks eligible for this day (due date > current day, has remaining time)
      const dayEligibleTasks = eligibleTasks.filter((task) => {
        const remaining = taskRemaining.get(task.id) || 0;
        return remaining > 0 && task.dueDate > currentDateStr;
      });

      // Calculate urgency and sort
      const sortedTasks = dayEligibleTasks
        .map((task) => {
          const daysUntilDue = daysBetween(currentDate, parseDate(task.dueDate));
          const remaining = taskRemaining.get(task.id) || 0;
          const urgency = (remaining * task.difficulty) / Math.max(1, daysUntilDue);
          return { task, urgency, daysUntilDue };
        })
        .sort((a, b) => {
          // Sort by urgency DESC, then due date ASC, then difficulty DESC
          if (b.urgency !== a.urgency) return b.urgency - a.urgency;
          if (a.task.dueDate !== b.task.dueDate) {
            return a.task.dueDate < b.task.dueDate ? -1 : 1;
          }
          return b.task.difficulty - a.task.difficulty;
        });

      // Allocate blocks
      while (availableMinutes >= MIN_BLOCK_SIZE && sortedTasks.length > 0) {
        // Find first task that can fit a block
        let allocated = false;

        for (let i = 0; i < sortedTasks.length; i++) {
          const { task } = sortedTasks[i];
          const remaining = taskRemaining.get(task.id) || 0;

          if (remaining <= 0) {
            sortedTasks.splice(i, 1);
            i--;
            continue;
          }

          // Calculate block size
          let blockSize = Math.min(DEFAULT_BLOCK_SIZE, remaining, availableMinutes);

          if (blockSize >= MIN_BLOCK_SIZE) {
            blocks.push({
              taskId: task.id,
              minutes: blockSize,
              completed: false,
            });

            taskRemaining.set(task.id, remaining - blockSize);
            availableMinutes -= blockSize;
            allocated = true;
            break;
          }
        }

        if (!allocated) {
          // No task could fit a minimum block
          break;
        }
      }

      if (blocks.length > 0) {
        days.push({ date: currentDateStr, blocks });
      }
    }

    currentDate = addDays(currentDate, 1);
  }

  // Check for tasks that couldn't be fully scheduled
  eligibleTasks.forEach((task) => {
    const remaining = taskRemaining.get(task.id) || 0;
    if (remaining > 0) {
      warnings.push(
        `"${task.title}" cannot be completed before due date (${remaining} minutes remaining)`
      );
    }
  });

  return {
    generatedAt: new Date().toISOString(),
    days,
    warnings,
  };
}

export function getTodayBlocks(plan: GeneratedPlan | null, todayStr: string): StudyBlock[] {
  if (!plan) return [];
  const todayPlan = plan.days.find((day) => day.date === todayStr);
  return todayPlan?.blocks || [];
}

export function calculateTotalMinutes(tasks: Task[]): {
  total: number;
  completed: number;
  remaining: number;
} {
  const total = tasks.reduce((sum, task) => sum + task.estimatedMinutes, 0);
  const completed = tasks.reduce((sum, task) => sum + task.completedMinutes, 0);
  return { total, completed, remaining: total - completed };
}

export function calculateWeeklyAvailability(availability: WeeklyAvailability): number {
  return Object.values(availability).reduce((sum, minutes) => sum + minutes, 0);
}
