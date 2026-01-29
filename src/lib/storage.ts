import { AppState, WeeklyAvailability } from '@/types';

export const STORAGE_KEY = 'study-planner-state';
export const CURRENT_VERSION = 1;

export const DEFAULT_AVAILABILITY: WeeklyAvailability = {
  monday: 60,
  tuesday: 60,
  wednesday: 60,
  thursday: 60,
  friday: 60,
  saturday: 0,
  sunday: 0,
};

export const DEFAULT_STATE: AppState = {
  tasks: [],
  availability: DEFAULT_AVAILABILITY,
  plan: null,
  version: CURRENT_VERSION,
};

export function loadState(): AppState {
  if (typeof window === 'undefined') {
    return DEFAULT_STATE;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_STATE;
    }

    const parsed = JSON.parse(stored) as AppState;
    return migrateState(parsed);
  } catch (error) {
    console.error('Failed to load state from localStorage:', error);
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save state to localStorage:', error);
  }
}

export function migrateState(state: AppState): AppState {
  let migrated = { ...state };

  // Future migrations go here
  // if (migrated.version < 2) {
  //   // Migration from v1 to v2
  //   migrated.version = 2;
  // }

  if (!migrated.version) {
    migrated.version = CURRENT_VERSION;
  }

  return migrated;
}

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importState(json: string): AppState | null {
  try {
    const parsed = JSON.parse(json) as AppState;

    // Basic validation
    if (!Array.isArray(parsed.tasks)) {
      throw new Error('Invalid tasks array');
    }
    if (!parsed.availability) {
      throw new Error('Missing availability');
    }

    return migrateState(parsed);
  } catch (error) {
    console.error('Failed to import state:', error);
    return null;
  }
}
