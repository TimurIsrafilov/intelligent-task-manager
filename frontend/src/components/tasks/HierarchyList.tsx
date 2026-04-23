import { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, Pencil, Trash2, Calendar } from 'lucide-react';
import { clsx } from 'clsx';
import type { Task } from '../../types';
import { useDeleteTask } from '../../hooks/useTasks';
import { useLang } from '../../contexts/LanguageContext';
import { PRIORITY_COLORS, STATUS_COLORS, formatDate, isOverdue } from '../../utils/constants';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface Props {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onOpenDetail: (task: Task) => void;
}

interface RowProps {
  task: Task;
  depth: number;
  subtasks?: Task[];
  onEdit: (task: Task) => void;
  onOpenDetail: (task: Task) => void;
  subtaskMap: Map<string, Task[]>;
}

function TaskRow({ task, depth, subtasks = [], onEdit, onOpenDetail, subtaskMap }: RowProps) {
  const [expanded, setExpanded] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const deleteMutation = useDeleteTask();
  const { t } = useLang();
  const overdue = isOverdue(task.dueDate, task.status);
  const hasChildren = subtasks.length > 0;

  const priorityLabels: Record<Task['priority'], string> = {
    LOW: t.priorityLow,
    MEDIUM: t.priorityMedium,
    HIGH: t.priorityHigh,
  };
  const statusLabels: Record<Task['status'], string> = {
    PENDING: t.statusPending,
    IN_PROGRESS: t.statusInProgress,
    DONE: t.statusDone,
  };

  return (
    <>
      {/* Row */}
      <div
        className={clsx(
          'group flex items-center gap-2 px-3 py-2 rounded-lg transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50',
          overdue && 'bg-red-50/40 dark:bg-red-950/20 hover:bg-red-50 dark:hover:bg-red-950/30',
          depth === 0 && 'font-medium',
        )}
        style={{ paddingLeft: `${depth * 20 + 12}px` }}
      >
        {/* Expand / leaf indicator */}
        <button
          className="shrink-0 w-5 h-5 flex items-center justify-center rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          onClick={() => hasChildren && setExpanded((v) => !v)}
          tabIndex={hasChildren ? 0 : -1}
          aria-label={expanded ? t.hideSubtasks : t.showSubtasks}
        >
          {hasChildren ? (
            expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          ) : (
            <span
              className={clsx(
                'block w-2 h-2 rounded-full',
                depth === 0 ? 'bg-gray-300 dark:bg-gray-600' : 'bg-gray-200 dark:bg-gray-700',
              )}
            />
          )}
        </button>

        {/* Task title — clickable to open drawer */}
        <button
          className={clsx(
            'flex-1 text-left text-sm truncate transition-colors hover:text-blue-600 dark:hover:text-blue-400',
            depth === 0
              ? 'font-semibold text-gray-900 dark:text-gray-100'
              : 'font-normal text-gray-700 dark:text-gray-300',
            overdue && 'text-red-700 dark:text-red-400',
          )}
          onClick={() => onOpenDetail(task)}
        >
          {task.title}
        </button>

        {/* Badges — hidden on small screens */}
        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <span className={clsx('badge text-[10px] py-0.5 px-1.5', PRIORITY_COLORS[task.priority])}>
            {priorityLabels[task.priority]}
          </span>
          <span className={clsx('badge text-[10px] py-0.5 px-1.5', STATUS_COLORS[task.status])}>
            {statusLabels[task.status]}
          </span>
          {task.category && (
            <span className="badge text-[10px] py-0.5 px-1.5 bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
              {task.category}
            </span>
          )}
          {overdue && (
            <span className="text-[10px] font-bold text-red-600 dark:text-red-400">
              {t.overdueBadge}
            </span>
          )}
          {task.dueDate && (
            <span
              className={clsx(
                'flex items-center gap-1 text-xs',
                overdue ? 'text-red-500 dark:text-red-400' : 'text-gray-400 dark:text-gray-500',
              )}
            >
              <Calendar size={11} />
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>

        {/* Action buttons — appear on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            className="btn-ghost p-1.5 rounded-md"
            onClick={(e) => { e.stopPropagation(); onEdit(task); }}
            aria-label={t.edit}
          >
            <Pencil size={13} />
          </button>
          <button
            className="btn-ghost p-1.5 rounded-md text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30"
            onClick={(e) => { e.stopPropagation(); setShowConfirm(true); }}
            aria-label={t.delete}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Subtasks */}
      {hasChildren && expanded && (
        <div className="relative">
          {/* Vertical connector line */}
          <div
            className="absolute top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-700"
            style={{ left: `${depth * 20 + 22}px` }}
          />
          {subtasks.map((child) => (
            <TaskRow
              key={child.id}
              task={child}
              depth={depth + 1}
              subtasks={subtaskMap.get(child.id) ?? []}
              onEdit={onEdit}
              onOpenDetail={onOpenDetail}
              subtaskMap={subtaskMap}
            />
          ))}
        </div>
      )}

      {/* Confirm delete */}
      {showConfirm && (
        <ConfirmDialog
          title={t.deleteTaskTitle}
          description={t.deleteConfirm(task.title)}
          confirmLabel={t.confirmDelete}
          danger
          loading={deleteMutation.isPending}
          onConfirm={() =>
            deleteMutation.mutate(task.id, { onSuccess: () => setShowConfirm(false) })
          }
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </>
  );
}

export function HierarchyList({ tasks, onEdit, onOpenDetail }: Props) {
  const idSet = useMemo(() => new Set(tasks.map((t) => t.id)), [tasks]);

  const subtaskMap = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((t) => {
      if (t.parentId && idSet.has(t.parentId)) {
        const arr = map.get(t.parentId) ?? [];
        arr.push(t);
        map.set(t.parentId, arr);
      }
    });
    return map;
  }, [tasks, idSet]);

  const roots = useMemo(
    () => tasks.filter((t) => !t.parentId || !idSet.has(t.parentId)),
    [tasks, idSet],
  );

  return (
    <div className="card p-2 space-y-0.5">
      {roots.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          depth={0}
          subtasks={subtaskMap.get(task.id) ?? []}
          onEdit={onEdit}
          onOpenDetail={onOpenDetail}
          subtaskMap={subtaskMap}
        />
      ))}
    </div>
  );
}
