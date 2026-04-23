import { Task } from '@prisma/client';

export const SYSTEM_PROMPT = `You are an intelligent task management assistant. 
Your role is to help users organize and prioritize their tasks effectively.
Always respond in valid JSON format as specified in each request.
Be concise and practical in your suggestions.`;

export function buildCategorizationPrompt(task: Pick<Task, 'title' | 'description'>): string {
  return `Analyze the following task and suggest a single category/tag for it.

Task title: "${task.title}"
Task description: "${task.description ?? 'No description provided'}"

Respond with valid JSON in this exact format:
{
  "category": "<category name>",
  "reasoning": "<brief explanation, 1 sentence>"
}

Categories should be concise labels like: Work, Personal, Health, Finance, Learning, Shopping, Home, Urgent, etc.`;
}

export function buildDecompositionPrompt(task: Pick<Task, 'title' | 'description'>): string {
  return `Break down the following complex task into 3-7 smaller, actionable subtasks.

Task title: "${task.title}"
Task description: "${task.description ?? 'No description provided'}"

Respond with valid JSON in this exact format:
{
  "subtasks": [
    "Subtask 1 description",
    "Subtask 2 description",
    "Subtask 3 description"
  ],
  "reasoning": "<brief explanation of the decomposition approach>"
}

Each subtask should be a concrete, actionable step that can be completed independently.`;
}

export function buildPriorityPrompt(
  task: Pick<Task, 'title' | 'description' | 'dueDate'>,
): string {
  const dueDateStr = task.dueDate
    ? `Due date: ${task.dueDate.toISOString().split('T')[0]}`
    : 'No due date specified';
  const today = new Date().toISOString().split('T')[0];

  return `Analyze this task and suggest a priority level.

Task title: "${task.title}"
Task description: "${task.description ?? 'No description provided'}"
${dueDateStr}
Today's date: ${today}

Respond with valid JSON in this exact format:
{
  "priority": "LOW" | "MEDIUM" | "HIGH",
  "reasoning": "<brief explanation, 1-2 sentences>"
}

Consider urgency (due date proximity), importance, and potential impact.`;
}

export function buildWorkloadSummaryPrompt(tasks: Task[], lang: string = 'en'): string {
  const now = new Date();
  const taskList = tasks.map((t) => ({
    title: t.title,
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString().split('T')[0] : null,
    category: t.category ?? null,
    overdue: t.dueDate ? t.dueDate < now && t.status !== 'DONE' : false,
  }));

  return `Analyze the user's current task workload and provide a natural-language summary.

Current date: ${now.toISOString().split('T')[0]}
Total tasks: ${tasks.length}

Tasks:
${JSON.stringify(taskList, null, 2)}

Provide a helpful, conversational summary covering:
1. Overall workload state (busy/manageable/light)
2. Overdue tasks (if any)
3. High-priority upcoming tasks
4. Workload distribution across statuses
5. One actionable recommendation

Respond with valid JSON in this exact format:
{
  "summary": "<natural language summary, 3-5 sentences>",
  "stats": {
    "total": <number>,
    "overdue": <number>,
    "pending": <number>,
    "inProgress": <number>,
    "done": <number>,
    "highPriority": <number>
  }
}
${lang === 'ru' ? 'IMPORTANT: Write the "summary" field in the Russian language.' : ''}`;
}
