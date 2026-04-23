/**
 * Frontend unit tests
 *
 * Run:  npm test
 *
 * Tests cover:
 *  1. Utility functions (formatDate, isOverdue, constants)
 *  2. TaskCard component rendering and interactions
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  formatDate,
  isOverdue,
  PRIORITY_LABELS,
  STATUS_LABELS,
  PRIORITY_COLORS,
  STATUS_COLORS,
} from '../utils/constants';
import { TaskCard } from '../components/tasks/TaskCard';
import type { Task } from '../types';
import { LanguageProvider } from '../contexts/LanguageContext';
import { ThemeProvider } from '../contexts/ThemeContext';

// ─── Helpers ───────────────────────────────────────────────────────────────────

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'test-id-1',
    title: 'Test Task',
    description: 'A description',
    priority: 'MEDIUM',
    status: 'PENDING',
    dueDate: null,
    category: null,
    parentId: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function renderCard(task: Task, handlers?: { onEdit?: () => void; onOpenDetail?: () => void }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <LanguageProvider>
          <TaskCard task={task} onEdit={handlers?.onEdit ?? vi.fn()} onOpenDetail={handlers?.onOpenDetail ?? vi.fn()} />
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

// ─── formatDate ────────────────────────────────────────────────────────────────

describe('formatDate()', () => {
  it('returns "—" for null', () => {
    expect(formatDate(null)).toBe('—');
  });

  it('formats an ISO date string to readable text', () => {
    const result = formatDate('2026-06-15T00:00:00.000Z');
    expect(result).toMatch(/Jun/);
    expect(result).toMatch(/15/);
    expect(result).toMatch(/2026/);
  });

  it('handles date-only string without time', () => {
    // Should not throw
    const result = formatDate('2026-12-31');
    expect(typeof result).toBe('string');
    expect(result).not.toBe('—');
  });
});

// ─── isOverdue ─────────────────────────────────────────────────────────────────

describe('isOverdue()', () => {
  it('returns false when dueDate is null', () => {
    expect(isOverdue(null, 'PENDING')).toBe(false);
  });

  it('returns false when status is DONE regardless of date', () => {
    expect(isOverdue('2000-01-01T00:00:00.000Z', 'DONE')).toBe(false);
  });

  it('returns true when dueDate is in the past and not DONE', () => {
    expect(isOverdue('2000-01-01T00:00:00.000Z', 'PENDING')).toBe(true);
  });

  it('returns false when dueDate is in the future', () => {
    expect(isOverdue('2099-01-01T00:00:00.000Z', 'IN_PROGRESS')).toBe(false);
  });
});

// ─── PRIORITY_LABELS ───────────────────────────────────────────────────────────

describe('PRIORITY_LABELS', () => {
  it('covers all priority levels', () => {
    expect(PRIORITY_LABELS.LOW).toBeTruthy();
    expect(PRIORITY_LABELS.MEDIUM).toBeTruthy();
    expect(PRIORITY_LABELS.HIGH).toBeTruthy();
  });
});

// ─── STATUS_LABELS ─────────────────────────────────────────────────────────────

describe('STATUS_LABELS', () => {
  it('covers all statuses', () => {
    expect(STATUS_LABELS.PENDING).toBeTruthy();
    expect(STATUS_LABELS.IN_PROGRESS).toBeTruthy();
    expect(STATUS_LABELS.DONE).toBeTruthy();
  });
});

// ─── PRIORITY_COLORS ──────────────────────────────────────────────────────────

describe('PRIORITY_COLORS', () => {
  it('each priority returns a non-empty class string', () => {
    expect(PRIORITY_COLORS.LOW).toMatch(/bg-/);
    expect(PRIORITY_COLORS.MEDIUM).toMatch(/bg-/);
    expect(PRIORITY_COLORS.HIGH).toMatch(/bg-/);
  });

  it('HIGH priority uses red color', () => {
    expect(PRIORITY_COLORS.HIGH).toMatch(/red/);
  });

  it('LOW priority uses green color', () => {
    expect(PRIORITY_COLORS.LOW).toMatch(/green/);
  });
});

// ─── STATUS_COLORS ────────────────────────────────────────────────────────────

describe('STATUS_COLORS', () => {
  it('DONE status uses emerald/green color', () => {
    expect(STATUS_COLORS.DONE).toMatch(/emerald/);
  });

  it('IN_PROGRESS status uses blue color', () => {
    expect(STATUS_COLORS.IN_PROGRESS).toMatch(/blue/);
  });
});

// ─── TaskCard component ────────────────────────────────────────────────────────

describe('<TaskCard />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders task title', () => {
    renderCard(makeTask({ title: 'My Task Title' }));
    expect(screen.getByText('My Task Title')).toBeInTheDocument();
  });

  it('renders task description', () => {
    renderCard(makeTask({ description: 'Some description text' }));
    expect(screen.getByText('Some description text')).toBeInTheDocument();
  });

  it('does not render description when null', () => {
    renderCard(makeTask({ description: null }));
    expect(screen.queryByText(/description/i)).not.toBeInTheDocument();
  });

  it('calls onOpenDetail when card is clicked', () => {
    const task = makeTask();
    const onOpenDetail = vi.fn();
    renderCard(task, { onOpenDetail });
    fireEvent.click(screen.getByRole('button', { name: /My Task Title|Test Task/i }) ?? screen.getByText('Test Task').closest('[role="button"]')!);
    expect(onOpenDetail).toHaveBeenCalledWith(task);
  });

  it('calls onEdit when edit button is clicked', () => {
    const task = makeTask();
    const onEdit = vi.fn();
    renderCard(task, { onEdit });
    fireEvent.click(screen.getByLabelText('Edit'));
    expect(onEdit).toHaveBeenCalledWith(task);
  });

  it('shows overdue badge when dueDate is in the past and status is not DONE', () => {
    renderCard(makeTask({ dueDate: '2000-01-01T00:00:00.000Z', status: 'PENDING' }));
    // Overdue badge should be present (text from translations)
    const card = document.querySelector('[role="button"]');
    expect(card?.classList.contains('border-red-200') || card?.className.includes('border-red')).toBe(true);
  });

  it('does NOT show overdue highlight for DONE tasks with past due date', () => {
    renderCard(makeTask({ dueDate: '2000-01-01T00:00:00.000Z', status: 'DONE' }));
    const card = document.querySelector('[role="button"]');
    expect(card?.className.includes('border-red')).toBe(false);
  });

  it('renders Edit and Delete action buttons', () => {
    renderCard(makeTask());
    expect(screen.getByLabelText('Edit')).toBeInTheDocument();
    expect(screen.getByLabelText('Delete')).toBeInTheDocument();
  });
});
