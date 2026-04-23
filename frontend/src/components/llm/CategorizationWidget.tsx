import { useState } from 'react';
import { Wand2, Check, X } from 'lucide-react';
import type { Task, CategorizationResult } from '../../types';
import { useLLMCategorize, useLLMApplyCategory } from '../../hooks/useTasks';
import { useLang } from '../../contexts/LanguageContext';
import { Spinner } from '../ui/Spinner';

interface CategorizationWidgetProps {
  task: Task;
}

export function CategorizationWidget({ task }: CategorizationWidgetProps) {
  const [result, setResult] = useState<CategorizationResult | null>(null);
  const categorizeMutation = useLLMCategorize();
  const applyMutation = useLLMApplyCategory();
  const { t } = useLang();

  const handleSuggest = () => {
    categorizeMutation.mutate(task.id, { onSuccess: setResult });
  };

  const handleApply = () => {
    if (!result) return;
    applyMutation.mutate({ taskId: task.id, category: result.category }, { onSuccess: () => setResult(null) });
  };

  return (
    <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-3 space-y-2 text-sm">
      <div className="flex items-center justify-between">
        <span className="font-medium text-blue-800 dark:text-blue-200">{t.smartCategorization}</span>
        {!result && (
          <button
            className="btn-primary text-xs py-1"
            onClick={handleSuggest}
            disabled={categorizeMutation.isPending}
          >
            {categorizeMutation.isPending ? <Spinner size={12} /> : <Wand2 size={12} />}
            {t.suggest}
          </button>
        )}
      </div>

      {result && (
        <div className="space-y-2">
          <div className="bg-white dark:bg-gray-800 rounded p-2 border border-blue-200 dark:border-blue-800">
            <p className="font-medium text-gray-800 dark:text-gray-100">
              {t.suggested}: <span className="text-blue-600 dark:text-blue-400">{result.category}</span>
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
