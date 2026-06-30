export type UserMode = 'student' | 'professional' | 'entrepreneur';

export interface SubTask {
  id: string;
  title: string;
  estimatedMinutes: number;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string; // ISO string (YYYY-MM-DD or full ISO)
  estimatedMinutes: number;
  actualMinutes?: number;
  completed: boolean;
  completedAt?: string;
  category: string;
  createdAt: string;
  
  // AI additions
  subTasks: SubTask[];
  aiPriorityOrder: number;
  aiExplanation: string;
  procrastinationRisk?: {
    type: 'last_minute_rush' | 'shiny_object' | 'stagnation_trap' | 'optimism_bias' | 'none';
    warningMessage: string;
    nextAction: string;
  } | null;
  
  lastStatusChange?: string;
}

export interface TimeBlock {
  id: string;
  taskId?: string; // Reference to a task, or null for general items (breaks, etc.)
  title: string;
  startTime: string; // e.g. "09:00"
  endTime: string; // e.g. "10:30"
  durationMinutes: number;
  type: 'task' | 'break' | 'buffer' | 'routine';
  reasoning?: string;
}

export interface DailySchedule {
  date: string;
  blocks: TimeBlock[];
  aiReasoning: string;
}

export interface CompletionHistoryItem {
  taskId: string;
  taskTitle: string;
  category: string;
  estimatedMinutes: number;
  actualMinutes: number;
  completedAt: string;
}

export interface HistoricalAccuracyStats {
  totalCompleted: number;
  averageEstimateMinutes: number;
  averageActualMinutes: number;
  globalBiasMultiplier: number; // actual / estimated
  categoryBiases: Record<string, number>; // category -> bias multiplier
}

export interface NotepadState {
  content: string;
  lastUpdated: string;
}
