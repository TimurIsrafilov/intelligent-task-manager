import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from '../api/tasks';
import type { TaskFilters, CreateTaskInput, UpdateTaskInput, Priority } from '../types';

export const TASKS_KEY = 'tasks';
export const TASK_KEY = 'task';

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: [TASKS_KEY, filters],
    queryFn: () => api.fetchTasks(filters),
  });
}

export function useTask(id: string | null) {
  return useQuery({
    queryKey: [TASK_KEY, id],
    queryFn: () => api.fetchTask(id!),
    enabled: !!id,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => api.createTask(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [TASKS_KEY] });
      qc.setQueryData<number>(['workload-trigger'], (old = 0) => old + 1);
      toast.success('Task created');
    },
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      api.updateTask(id, input),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: [TASKS_KEY] });
      qc.invalidateQueries({ queryKey: [TASK_KEY, vars.id] });
      toast.success('Task updated');
    },
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteTask(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [TASKS_KEY] });
      toast.success('Task deleted');
    },
  });
}

export function useAddComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, text }: { taskId: string; text: string }) =>
      api.addComment(taskId, text),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: [TASK_KEY, vars.taskId] });
    },
  });
}

export function useDeleteComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, commentId }: { taskId: string; commentId: string }) =>
      api.deleteComment(taskId, commentId),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: [TASK_KEY, vars.taskId] });
    },
  });
}

export function useLLMCategorize() {
  return useMutation({ mutationFn: (taskId: string) => api.llmCategorize(taskId) });
}

export function useLLMApplyCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, category }: { taskId: string; category: string }) =>
      api.llmApplyCategory(taskId, category),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: [TASKS_KEY] });
      qc.invalidateQueries({ queryKey: [TASK_KEY, vars.taskId] });
      toast.success('Category applied');
    },
  });
}

export function useLLMDecompose() {
  return useMutation({ mutationFn: (taskId: string) => api.llmDecompose(taskId) });
}

export function useLLMApplyDecomposition() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, subtasks }: { taskId: string; subtasks: string[] }) =>
      api.llmApplyDecomposition(taskId, subtasks),
    onSuccess: (tasks, vars) => {
      qc.invalidateQueries({ queryKey: [TASKS_KEY] });
      qc.invalidateQueries({ queryKey: [TASK_KEY, vars.taskId] });
      toast.success(`${tasks.length} subtasks created`);
    },
  });
}

export function useLLMSuggestPriority() {
  return useMutation({ mutationFn: (taskId: string) => api.llmSuggestPriority(taskId) });
}

export function useLLMApplyPriority() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, priority }: { taskId: string; priority: Priority }) =>
      api.llmApplyPriority(taskId, priority),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: [TASKS_KEY] });
      qc.invalidateQueries({ queryKey: [TASK_KEY, vars.taskId] });
      toast.success('Priority applied');
    },
  });
}

export function useLLMWorkloadSummary(lang: string) {
  return useMutation({ mutationFn: () => api.llmWorkloadSummary(lang) });
}
