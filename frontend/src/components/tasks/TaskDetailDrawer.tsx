import { useState } from 'react';
import { Pencil, Trash2, MessageSquare, GitFork, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import type { Task } from '../../types';
import { useTask, useDeleteTask } from '../../hooks/useTasks';
import { useLang } from '../../contexts/LanguageContext';
import {
  PRIORITY_COLORS,
  STATUS_COLORS,
  formatDate,
  isOverdue,
} from '../../utils/constants';
import { Spinner } from '../ui/Spinner';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { LLMPanel } from '../llm/LLMPanel';
import { TaskComments } from './TaskComments';

interface TaskDetailDrawerProps {
  taskId: string;
  onEdit: (task: Task) => void;
  onClose: () => void;
  onNavigateTo: (taskId: string) => void;
}

export function TaskDetailDrawer({ taskId, onEdit, onClose, onNavigateTo }: TaskDetailDrawerProps) {
  const { data: task, isLoading } = useTask(taskId);
  const { t } = useLang();
  const [showConfirm, setShowConfirm] = useState(false);
  const [showComments, setShowComments] = useState(true);
  const deleteMutation = useDeleteTask();

  if (isLoading || !task) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size={28} />
      </div>
    );
  }

  const overdue = isOverdue(task.dueDate, task.status);

  const priorityLabels = { LOW: t.priorityLow, MEDIUM: t.priorityMedium, HIGH: t.priorityHigh };
  const statusLabels = { PENDING: t.statusPending, IN_PROGRESS: t.statusInProgress, DONE: t.statusDone };

  return (
    <div className="flex flex-col h-full">
      {/* Main content */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">

        {/* Title + actions */}
        <div className="px-5 py-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 leading-tight">
              {task.title}
            </h3>
            <div className="flex gap-1 shrink-0">
              <button
                className="btn-ghost p-1.5 rounded-lg"
                onClick={() => onEdit(task)}
                aria-label={t.editTask}
              >
                <Pencil size={15} />
              </button>
              <button
                className="btn-ghost p-1.5 rounded-lg text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30"
                onClick={() => setShowConfirm(true)}
                aria-label={t.delete}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            {overdue && (
              <span className="badge bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300">
                {t.overdueBadge}
              </span>
            )}
            <span className={clsx('badge', PRIORITY_COLORS[task.priority])}>
              {priorityLabels[task.priority]}
            </span>
            <span className={clsx('badge', STATUS_COLORS[task.status])}>
              {statusLabels[task.status]}
            </span>
            {task.category && (
              <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                {task.category}
              </span>
            )}
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
            {task.dueDate && (
              <span className={clsx(overdue && 'text-red-600 dark:text-red-400 font-medium')}>
                {t.due}: {formatDate(task.dueDate)}
              </span>
            )}
            <span>{t.createdAtLabel}: {formatDate(task.createdAt)}</span>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <div className="px-5 py-4">
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
              {task.description}
            </p>
          </div>
        )}

        {/* Parent task */}
        {task.parentId && (
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              {t.parentTaskLabel}
            </p>
            <button
              className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
              onClick={() => onNavigateTo(task.parentId!)}
            >
              <ChevronRight size={14} />
              {t.parentTaskLabel} ↗
            </button>
          </div>
        )}

        {/* Subtasks */}
        <div className="px-5 py-4">
          <div className="flex items-center gap-2 mb-3">
            <GitFork size={15} className="text-gray-400" />
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              {t.subtasksSection} ({task.subtasks.length})
            </p>
          </div>
          {task.subtasks.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500">{t.noSubtasks}</p>
          ) : (
            <ul className="space-y-1">
              {task.subtasks.map((sub) => (
                <li key={sub.id}>
                  <button
                    className="w-full flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 text-left group"
                    onClick={() => onNavigateTo(sub.id)}
                  >
                    <span className={clsx(
                      'w-2 h-2 rounded-full shrink-0',
                      sub.status === 'DONE' ? 'bg-emerald-500' :
                      sub.status === 'IN_PROGRESS' ? 'bg-blue-500' : 'bg-gray-300',
                    )} />
                    <span className="truncate group-hover:underline">{sub.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* AI Tools */}
        <div className="px-5 py-4">
          <LLMPanel task={task} />
        </div>

        {/* Comments */}
        <div className="px-5 py-4">
          <button
            className="flex items-center gap-2 mb-3 w-full text-left"
            onClick={() => setShowComments((v) => !v)}
          >
            <MessageSquare size={15} className="text-gray-400" />
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              {t.comments} ({task.comments.length})
            </p>
          </button>
          {showComments && <TaskComments taskId={task.id} comments={task.comments} />}
        </div>
      </div>

      {/* Delete confirm */}
      {showConfirm && (
        <ConfirmDialog
          title={t.deleteTaskTitle}
          description={t.deleteConfirm(task.title)}
          confirmLabel={t.confirmDelete}
          danger
          loading={deleteMutation.isPending}
          onConfirm={() =>
            deleteMutation.mutate(task.id, {
              onSuccess: () => {
                setShowConfirm(false);
                onClose();
              },
            })
          }
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </div>
  );
}
