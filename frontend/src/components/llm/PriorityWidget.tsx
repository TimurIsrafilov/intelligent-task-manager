import { useState } from 'react';
import { Wand2, Check, X } from 'lucide-react';
import { clsx } from 'clsx';
import type { Task, PriorityResult } from '../../types';
import { useLLMSuggestPriority, useLLMApplyPriority } from '../../hooks/useTasks';
import { PRIORITY_COLORS } from '../../utils/constants';
import { useLang } from '../../contexts/LanguageContext';
import { Spinner } from '../ui/Spinner';

interface PriorityWidgetProps {
  task: Task;
}

export function PriorityWidget({ task }: PriorityWidgetProps) {
  const [result, setResult] = useState<PriorityResult | null>(null);
  const suggestMutation = useLLMSuggestPriority();
  const applyMutation = useLLMApplyPriority();
  const { t } = useLang();

  const priorityLabels = { LOW: t.priorityLow, MEDIUM: t.priorityMedium, HIGH: t.priorityHigh };

  const handleSuggest = () => {
    suggestMutation.mutate(task.id, { onSuccess: setResult });
  };

  const handleApply = () => {
    if (!result) return;
    applyMutation.mutate(
      { taskId: task.id, priority: result.priority },
      { onSuccess: () => setResult(null) },
    );
  };

  return (
    <div className="bg-yellow-50 dark:bg-yellow-950 rounded-lg p-3 space-y-2 text-sm">
      <div className="flex items-center justify-between">
        <span className="font-medium text-yellow-800 dark:text-yellow-200">{t.prioritySuggestion}</span>
        {!result && (
          <button
            className="btn-primary text-xs py-1"
            onClick={handleSuggest}
            disabled={suggestMutation.isPending}
          >
            {suggestMutation.isPending ? <Spinner size={12} /> : <Wand2 size={12} />}
            {t.suggest}
          </button>
        )}
      </div>

      {result && (
        <div className="space-y-2">
          <div className="bg-white dark:bg-gray-800 rounded p-2 border border-yellow-200 dark:border-yellow-800">
            <p className="font-medium text-gray-800 dark:text-gray-100">
              {t.suggested}:{' '}
              <span className={clsx('badge', PRIORITY_COLORS[result.priority])}>
                {priorityLabels[result.priority]}
              </span>
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{result.reasoning}</p>
          </div>
          <div className="flex gap-2">
            <button
              className="btn-primary text-xs py-1 flex-1"
              onClick={handleApply}
              disabled={applyMutation.isPending}
            >
              {applyMutation.isPending ? <Spinner size={12} /> : <Check size={12} />}
              {t.apply}
            </button>
            <button className="btn-secondary text-xs py-1" onClick={() => setResult(null)}>
              <X size={12} /> {t.dismiss}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
