import { useState, useMemo, useEffect } from 'react';
import { Plus, LayoutGrid, LayoutList, Network, CheckCircle2, Clock, AlertTriangle, Flame } from 'lucide-react';
import type { Task } from '../../types';
import type { TaskFilters } from '../../types';
import { useTasks, useCreateTask, useUpdateTask } from '../../hooks/useTasks';
import { useLang } from '../../contexts/LanguageContext';
import { GroupedTaskGrid } from './GroupedTaskGrid';
import { HierarchyList } from './HierarchyList';
import { TaskForm } from './TaskForm';
import { TaskFiltersBar } from './TaskFiltersBar';
import { HierarchyView } from './HierarchyView';
import { TaskDetailDrawer } from './TaskDetailDrawer';
import { DrawerPanel } from '../ui/DrawerPanel';
import { Modal } from '../ui/Modal';
import { Spinner } from '../ui/Spinner';

type ViewMode = 'tile' | 'list' | 'canvas';

export function TaskList() {
  const [filters, setFilters] = useState<TaskFilters>({});
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [drawerTaskId, setDrawerTaskId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('tile');
  const { t } = useLang();

  const { data, isLoading, isError } = useTasks(filters);
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();

  const tasks = data?.data ?? [];

  const stats = useMemo(() => {
    const now = new Date();
    const active = tasks.filter((t) => t.status !== 'DONE').length;
    const done = tasks.filter((t) => t.status === 'DONE').length;
    const overdue = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'DONE',
    ).length;
    const high = tasks.filter((t) => t.priority === 'HIGH' && t.status !== 'DONE').length;
    return { total: tasks.length, active, done, overdue, high };
  }, [tasks]);

  const openDrawer = (task: Task) => setDrawerTaskId(task.id);

  // Lock page scroll in canvas mode so the canvas fills the viewport exactly
  useEffect(() => {
    if (viewMode === 'canvas') {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      return () => {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
      };
    }
  }, [viewMode]);

  const viewButtons: { mode: ViewMode; icon: React.ReactNode; label: string }[] = [
    { mode: 'tile', icon: <LayoutGrid size={13} />, label: t.viewTile },
    { mode: 'list', icon: <LayoutList size={13} />, label: t.viewList },
    { mode: 'canvas', icon: <Network size={13} />, label: t.viewCanvas },
  ];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <TaskFiltersBar filters={filters} onChange={setFilters} />

        <div className="flex items-center gap-2 shrink-0">
          {/* View toggle */}
          <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            {viewButtons.map(({ mode, icon, label }, i) => (
              <button
                key={mode}
                className={`px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  i > 0 ? 'border-l border-gray-200 dark:border-gray-700' : ''
                } ${
                  viewMode === mode
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
                onClick={() => setViewMode(mode)}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>

          <button className="btn-primary shrink-0" onClick={() => setIsCreating(true)}>
            <Plus size={16} />
            {t.newTask}
          </button>
        </div>
      </div>

      {/* Stats bar */}
      {data && tasks.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {stats.total} {t.statsTasks}
          </span>
          <span className="text-gray-300 dark:text-gray-600">&bull;</span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 rounded-full px-2.5 py-1">
            <Clock size={11} />
            {stats.active} {t.statsActive}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 rounded-full px-2.5 py-1">
            <CheckCircle2 size={11} />
            {stats.done} {t.statsDone}
          </span>
          {stats.overdue > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/50 rounded-full px-2.5 py-1">
              <AlertTriangle size={11} />
              {stats.overdue} {t.statsOverdue}
            </span>
          )}
          {stats.high > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/50 rounded-full px-2.5 py-1">
              <Flame size={11} />
              {stats.high} {t.statsHighPriority}
            </span>
          )}
        </div>
      )}

      {/* List */}
      {isLoading && (
        <div className="flex items-center justify-center py-16 text-gray-400">
          <Spinner size={28} />
        </div>
      )}

      {isError && (
        <div className="card p-8 text-center text-sm text-red-600 dark:text-red-400">
          {t.failedToLoad}
        </div>
      )}

      {!isLoading && !isError && tasks.length === 0 && (
        <div className="card p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">{t.noTasksFound}</p>
          <button className="btn-primary mt-4 mx-auto" onClick={() => setIsCreating(true)}>
            <Plus size={16} /> {t.createFirstTask}
          </button>
        </div>
      )}

      {!isLoading && !isError && tasks.length > 0 && (
        <>
          {viewMode === 'tile' && (
            <GroupedTaskGrid tasks={tasks} onEdit={setEditingTask} onOpenDetail={openDrawer} />
          )}
          {viewMode === 'list' && (
            <HierarchyList tasks={tasks} onEdit={setEditingTask} onOpenDetail={openDrawer} />
          )}
          {viewMode === 'canvas' && (
            <HierarchyView tasks={tasks} onTaskClick={openDrawer} fullHeight />
          )}
        </>
      )}

      {/* Create Modal */}
      {isCreating && (
        <Modal title={t.createTaskTitle} onClose={() => setIsCreating(false)}>
          <TaskForm
            isLoading={createMutation.isPending}
            onCancel={() => setIsCreating(false)}
            onSubmit={(data) => {
              createMutation.mutate(data, { onSuccess: () => setIsCreating(false) });
            }}
          />
        </Modal>
      )}

      {/* Edit Modal */}
      {editingTask && (
        <Modal title={t.editTaskTitle} onClose={() => setEditingTask(null)}>
          <TaskForm
            defaultValues={editingTask}
            isLoading={updateMutation.isPending}
            onCancel={() => setEditingTask(null)}
            onSubmit={(data) => {
              updateMutation.mutate(
                { id: editingTask.id, input: data },
                { onSuccess: () => setEditingTask(null) },
              );
            }}
          />
        </Modal>
      )}

      {/* Task detail drawer */}
      <DrawerPanel
        open={!!drawerTaskId}
        onClose={() => setDrawerTaskId(null)}
        title={t.taskDetails}
      >
        {drawerTaskId && (
          <TaskDetailDrawer
            taskId={drawerTaskId}
            onEdit={(task) => {
              setDrawerTaskId(null);
              setEditingTask(task);
            }}
            onClose={() => setDrawerTaskId(null)}
            onNavigateTo={(id) => setDrawerTaskId(id)}
          />
        )}
      </DrawerPanel>
    </div>
  );
}

