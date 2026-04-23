import { useState } from 'react';
import { Pencil, Trash2, Wand2, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import type { Task } from '../../types';
import {
  PRIORITY_COLORS,
  STATUS_COLORS,
  formatDate,
  isOverdue,
} from '../../utils/constants';
import { useLang } from '../../contexts/LanguageContext';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { LLMPanel } from '../llm/LLMPanel';
import { useDeleteTask } from '../../hooks/useTasks';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onOpenDetail: (task: Task) => void;
}

export function TaskCard({ task, onEdit, onOpenDetail }: TaskCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showLLM, setShowLLM] = useState(false);
  const deleteMutation = useDeleteTask();
  const overdue = isOverdue(task.dueDate, task.status);
  const { t } = useLang();

  const priorityLabels = { LOW: t.priorityLow, MEDIUM: t.priorityMedium, HIGH: t.priorityHigh };
  const statusLabels = { PENDING: t.statusPending, IN_PROGRESS: t.statusInProgress, DONE: t.statusDone };

  const stopProp = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <>
      <div
        className={clsx('card p-4 flex flex-col gap-3 cursor-pointer hover:shadow-md transition-shadow', overdue && 'border-red-200 dark:border-red-800')}
        onClick={() => onOpenDetail(task)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onOpenDetail(task)}
      >
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">{task.title}</h3>
              {overdue && (
                <span className="badge bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 text-[10px]">{t.overdueBadge}</span>
              )}
            </div>
            {task.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{task.description}</p>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0" onClick={stopProp}>
            <button
              className="btn-ghost p-1.5 rounded-lg"
              onClick={() => onEdit(task)}
              aria-label="Edit"
            >
              <Pencil size={14} />
            </button>
            <button
              className="btn-ghost p-1.5 rounded-lg text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30"
              onClick={() => setShowConfirm(true)}
              aria-label="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={clsx('badge', PRIORITY_COLORS[task.priority])}>
            {priorityLabels[task.priority]}
          </span>
          <span className={clsx('badge', STATUS_COLORS[task.status])}>
            {statusLabels[task.status]}
          </span>
          {task.category && (
            <span className="badge bg-purple-100 text-purple-700">{task.category}</span>
          )}
          {task.dueDate && (
            <span className={clsx('text-xs', overdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-500 dark:text-gray-400')}>
              {t.due} {formatDate(task.dueDate)}
            </span>
          )}
        </div>
        <div className="text-xs text-gray-400 dark:text-gray-500">
          {t.createdAtLabel} {formatDate(task.createdAt)}
        </div>

        {/* LLM Toggle */}
        <div onClick={stopProp}>
          <button
            className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium w-fit"
            onClick={() => setShowLLM((v) => !v)}
          >
            <Wand2 size={13} />
            {t.aiTools}
            <ChevronDown
              size={13}
              className={clsx('transition-transform', showLLM && 'rotate-180')}
            />
          </button>

          {/* LLM Panel */}
          {showLLM && <LLMPanel task={task} />}
        </div>
      </div>

      {showConfirm && (
        <ConfirmDialog
          title={t.deleteTaskTitle}
          description={t.deleteConfirm(task.title)}
          confirmLabel={t.confirmDelete}
          danger
          loading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(task.id, { onSuccess: () => setShowConfirm(false) })}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </>
  );
}
