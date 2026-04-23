import { useCallback } from 'react';
import { Search, X } from 'lucide-react';
import type { TaskFilters, Priority, Status } from '../../types';
import { useLang } from '../../contexts/LanguageContext';

interface TaskFiltersBarProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
}

export function TaskFiltersBar({ filters, onChange }: TaskFiltersBarProps) {
  const { t } = useLang();

  const update = useCallback(
    (patch: Partial<TaskFilters>) => onChange({ ...filters, ...patch }),
    [filters, onChange],
  );

  const hasActiveFilters = filters.status || filters.priority || filters.search;

  return (
    <div className="flex items-center gap-2 flex-wrap flex-1">
      {/* Search */}
      <div className="relative flex-1 min-w-[180px] max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="input pl-8 pr-8"
          placeholder={t.searchPlaceholder}
          value={filters.search ?? ''}
          onChange={(e) => update({ search: e.target.value || undefined })}
        />
        {filters.search && (
          <button
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            onClick={() => update({ search: undefined })}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Status filter */}
      <select
        className="input w-auto"
        value={filters.status ?? ''}
        onChange={(e) => update({ status: (e.target.value as Status) || undefined })}
      >
        <option value="">{t.allStatuses}</option>
        <option value="PENDING">{t.statusPending}</option>
        <option value="IN_PROGRESS">{t.statusInProgress}</option>
        <option value="DONE">{t.statusDone}</option>
      </select>

      {/* Priority filter */}
      <select
        className="input w-auto"
        value={filters.priority ?? ''}
        onChange={(e) => update({ priority: (e.target.value as Priority) || undefined })}
      >
        <option value="">{t.allPriorities}</option>
        <option value="LOW">{t.priorityLow}</option>
        <option value="MEDIUM">{t.priorityMedium}</option>
        <option value="HIGH">{t.priorityHigh}</option>
      </select>

      {/* Clear filters */}
      {hasActiveFilters && (
        <button className="btn-ghost text-xs text-gray-500 dark:text-gray-400" onClick={() => onChange({})}>
          <X size={13} /> {t.clear}
        </button>
      )}
    </div>
  );
}
