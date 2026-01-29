export interface Task {
  id: string;
  title: string;
  course: string;
  dueDate: string; // ISO date "YYYY-MM-DD"
  estimatedMinutes: number;
  completedMinutes: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  notes: string;
  createdAt: string; // ISO timestamp
}

export interface WeeklyAvailability {
  monday: number;
  tuesday: number;
  wednesday: number;
  thursday: number;
  friday: number;
  saturday: number;
  sunday: number;
}

export interface StudyBlock {
  taskId: string;
  minutes: number;
  completed: boolean;
}

export interface PlanDay {
  date: string; // "YYYY-MM-DD"
  blocks: StudyBlock[];
}

export interface GeneratedPlan {
  generatedAt: string; // ISO timestamp
  days: PlanDay[];
  warnings: string[];
}

export interface AppState {
  tasks: Task[];
  availability: WeeklyAvailability;
  plan: GeneratedPlan | null;
  version: number;
}

export type DayOfWeek = keyof WeeklyAvailability;
