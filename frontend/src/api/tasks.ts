import api from './client';
import type {
  Task,
  TaskDetail,
  Comment,
  TaskFilters,
  CreateTaskInput,
  UpdateTaskInput,
  ApiResponse,
  CategorizationResult,
  DecompositionResult,
  PriorityResult,
  WorkloadSummaryResult,
  Priority,
} from '../types';

// Tasks
export async function fetchTasks(filters: TaskFilters): Promise<ApiResponse<Task[]>> {
  const params: Record<string, string> = {};
  if (filters.status) params.status = filters.status;
  if (filters.priority) params.priority = filters.priority;
  if (filters.search) params.search = filters.search;
  if (filters.dueBefore) params.dueBefore = filters.dueBefore;
  if (filters.dueAfter) params.dueAfter = filters.dueAfter;
  const res = await api.get<ApiResponse<Task[]>>('/tasks', { params });
  return res.data;
}

export async function fetchTask(id: string): Promise<TaskDetail> {
  const res = await api.get<ApiResponse<TaskDetail>>(`/tasks/${id}`);
  return res.data.data;
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const res = await api.post<ApiResponse<Task>>('/tasks', input);
  return res.data.data;
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  const res = await api.patch<ApiResponse<Task>>(`/tasks/${id}`, input);
  return res.data.data;
}

export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

// Comments
export async function addComment(taskId: string, text: string): Promise<Comment> {
  const res = await api.post<ApiResponse<Comment>>(`/tasks/${taskId}/comments`, { text });
  return res.data.data;
}

export async function deleteComment(taskId: string, commentId: string): Promise<void> {
  await api.delete(`/tasks/${taskId}/comments/${commentId}`);
}

// LLM
export async function llmCategorize(taskId: string): Promise<CategorizationResult> {
  const res = await api.post<ApiResponse<CategorizationResult>>(`/llm/categorize/${taskId}`);
  return res.data.data;
}

export async function llmApplyCategory(taskId: string, category: string): Promise<Task> {
  const res = await api.post<ApiResponse<Task>>(`/llm/categorize/${taskId}/apply`, { category });
  return res.data.data;
}

export async function llmDecompose(taskId: string): Promise<DecompositionResult> {
  const res = await api.post<ApiResponse<DecompositionResult>>(`/llm/decompose/${taskId}`);
  return res.data.data;
}

export async function llmApplyDecomposition(taskId: string, subtasks: string[]): Promise<Task[]> {
  const res = await api.post<ApiResponse<Task[]>>(`/llm/decompose/${taskId}/apply`, { subtasks });
  return res.data.data;
}

export async function llmSuggestPriority(taskId: string): Promise<PriorityResult> {
  const res = await api.post<ApiResponse<PriorityResult>>(`/llm/priority/${taskId}`);
  return res.data.data;
}

export async function llmApplyPriority(taskId: string, priority: Priority): Promise<Task> {
  const res = await api.post<ApiResponse<Task>>(`/llm/priority/${taskId}/apply`, { priority });
  return res.data.data;
}

export async function llmWorkloadSummary(lang: string): Promise<WorkloadSummaryResult> {
  const res = await api.get<ApiResponse<WorkloadSummaryResult>>(`/llm/workload-summary?lang=${lang}`);
  return res.data.data;
}
