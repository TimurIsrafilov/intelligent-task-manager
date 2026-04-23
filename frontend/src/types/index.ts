export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
export type Status = 'PENDING' | 'IN_PROGRESS' | 'DONE';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: Status;
  dueDate: string | null;
  category: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  text: string;
  createdAt: string;
}

export interface TaskDetail extends Task {
  subtasks: Task[];
  comments: Comment[];
}

export interface TaskFilters {
  status?: Status | '';
  priority?: Priority | '';
  search?: string;
  dueBefore?: string;
  dueAfter?: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority: Priority;
  status?: Status;
  dueDate?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  priority?: Priority;
  status?: Status;
  dueDate?: string | null;
  category?: string | null;
}

export interface ApiResponse<T> {
  data: T;
  total?: number;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown[];
  };
}

// LLM types
export interface CategorizationResult {
  category: string;
  reasoning: string;
}

export interface DecompositionResult {
  subtasks: string[];
  reasoning: string;
}

export interface PriorityResult {
  priority: Priority;
  reasoning: string;
}

export interface WorkloadStats {
  total: number;
  overdue: number;
  pending: number;
  inProgress: number;
  done: number;
  highPriority: number;
}

export interface WorkloadSummaryResult {
  summary: string;
  stats: WorkloadStats;
}
