import { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, GitBranch } from 'lucide-react';
import { clsx } from 'clsx';
import type { Task } from '../../types';
import { TaskCard } from './TaskCard';
import { useLang } from '../../contexts/LanguageContext';

interface Props {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onOpenDetail: (task: Task) => void;
}

export function GroupedTaskGrid({ tasks, onEdit, onOpenDetail }: Props) {
  const { t } = useLang();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const idSet = useMemo(() => new Set(tasks.map((task) => task.id)), [tasks]);

  const subtaskMap = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((task) => {
      if (task.parentId && idSet.has(task.parentId)) {
        const arr = map.get(task.parentId) ?? [];
        arr.push(task);
        map.set(task.parentId, arr);
      }
    });
    return map;
  }, [tasks, idSet]);

  // Only show root tasks (independent tasks or parents)
  const roots = useMemo(
    () => tasks.filter((task) => !task.parentId || !idSet.has(task.parentId)),
    [tasks, idSet],
  );

  const hasHierarchy = subtaskMap.size > 0;

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // No hierarchy → flat 3-col grid
  if (!hasHierarchy) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onEdit={onEdit} onOpenDetail={onOpenDetail} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {roots.map((rootTask) => {
        const subs = subtaskMap.get(rootTask.id) ?? [];
        const isOpen = expanded.has(rootTask.id);

        return (
          <div key={rootTask.id}>
            {/* Root task — full width */}
            <TaskCard task={rootTask} onEdit={onEdit} onOpenDetail={onOpenDetail} />

            {/* Subtask expand toggle */}
            {subs.length > 0 && (
              <button
                className={clsx(
                  'mt-1 w-full flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-medium transition-colors border',
                  isOpen
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                    : 'bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50',
                )}
                onClick={() => toggle(rootTask.id)}
              >
                <GitBranch size={12} />
                <span>{t.subtasksOf(subs.length)}</span>
                <span className="ml-auto flex items-center gap-1">
                  <span className="text-[10px] opacity-75">
                    {isOpen ? t.hideSubtasks : t.showSubtasks}
                  </span>
                  {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </span>
              </button>
            )}

            {/* Subtask cards — indented grid */}
            {subs.length > 0 && isOpen && (
              <div className="mt-1.5 ml-5 pl-3 border-l-2 border-blue-200 dark:border-blue-800">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {subs.map((sub) => (
                    <div key={sub.id} className="relative">
                      {/* Child indicator dot */}
                      <div className="absolute -left-[18px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-blue-200 dark:bg-blue-800 border-2 border-white dark:border-gray-900 z-10" />
                      <TaskCard task={sub} onEdit={onEdit} onOpenDetail={onOpenDetail} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
