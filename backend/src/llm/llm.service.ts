import { Task, Priority } from '@prisma/client';
import openai, { MODEL } from './client';
import {
  SYSTEM_PROMPT,
  buildCategorizationPrompt,
  buildDecompositionPrompt,
  buildPriorityPrompt,
  buildWorkloadSummaryPrompt,
} from './prompts';
import { AppError } from '../utils/errors';
import logger from '../utils/logger';

async function callLLM(userPrompt: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new AppError(502, 'LLM returned empty response', 'LLM_EMPTY_RESPONSE');
  return content;
}

function parseJSON<T>(raw: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    logger.error('Failed to parse LLM JSON', { raw });
    throw new AppError(502, 'LLM returned invalid JSON', 'LLM_PARSE_ERROR');
  }
}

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

export interface WorkloadSummaryResult {
  summary: string;
  stats: {
    total: number;
    overdue: number;
    pending: number;
    inProgress: number;
    done: number;
    highPriority: number;
  };
}

export async function suggestCategory(
  task: Pick<Task, 'title' | 'description'>,
): Promise<CategorizationResult> {
  const raw = await callLLM(buildCategorizationPrompt(task));
  const result = parseJSON<CategorizationResult>(raw);
  if (!result.category) throw new AppError(502, 'LLM did not return a category', 'LLM_INVALID');
  return result;
}

export async function decomposeTask(
  task: Pick<Task, 'title' | 'description'>,
): Promise<DecompositionResult> {
  const raw = await callLLM(buildDecompositionPrompt(task));
  const result = parseJSON<DecompositionResult>(raw);
  if (!Array.isArray(result.subtasks) || result.subtasks.length === 0) {
    throw new AppError(502, 'LLM did not return subtasks', 'LLM_INVALID');
  }
  return result;
}

export async function suggestPriority(
  task: Pick<Task, 'title' | 'description' | 'dueDate'>,
): Promise<PriorityResult> {
  const raw = await callLLM(buildPriorityPrompt(task));
  const result = parseJSON<PriorityResult>(raw);
  const validPriorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH'];
  if (!validPriorities.includes(result.priority)) {
    throw new AppError(502, 'LLM returned invalid priority', 'LLM_INVALID');
  }
  return result;
}

export async function generateWorkloadSummary(tasks: Task[], lang: string = 'en'): Promise<WorkloadSummaryResult> {
  const raw = await callLLM(buildWorkloadSummaryPrompt(tasks, lang));
  const result = parseJSON<WorkloadSummaryResult>(raw);
  if (!result.summary) throw new AppError(502, 'LLM did not return summary', 'LLM_INVALID');
  return result;
}
