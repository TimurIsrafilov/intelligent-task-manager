import { useState, useRef, useEffect } from 'react';
import { BarChart2, X, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { WorkloadSummaryResult } from '../../types';
import { useLLMWorkloadSummary } from '../../hooks/useTasks';
import { useLang } from '../../contexts/LanguageContext';
import { Spinner } from '../ui/Spinner';

export function WorkloadSummary() {
  const [result, setResult] = useState<WorkloadSummaryResult | null>(null);
  const { t, lang } = useLang();
  const mutation = useLLMWorkloadSummary(lang);

  const { data: triggerCount = 0 } = useQuery<number>({
    queryKey: ['workload-trigger'],
    queryFn: () => 0,
    staleTime: Infinity,
    initialData: 0,
  });
  const prevTriggerRef = useRef(0);
  useEffect(() => {
    if (triggerCount > prevTriggerRef.current) {
      prevTriggerRef.current = triggerCount;
      mutation.mutate(undefined, { onSuccess: setResult });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerCount]);

  const handleGenerate = () => {
    mutation.mutate(undefined, { onSuccess: setResult });
  };

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart2 size={18} className="text-indigo-500" />
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">{t.workloadTitle}</h2>
        </div>
        <div className="flex gap-2">
          {result && (
            <button className="btn-ghost text-xs" onClick={() => setResult(null)}>
              <X size={13} />
            </button>
          )}
          <button
            className="btn-secondary text-xs"
            onClick={handleGenerate}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? <Spinner size={13} /> : <RefreshCw size={13} />}
            {result ? t.refresh : t.generateSummary}
          </button>
        </div>
      </div>

      {result && (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {[
              { label: t.total, value: result.stats.total, color: 'text-gray-700 dark:text-gray-200' },
              { label: t.overdue, value: result.stats.overdue, color: 'text-red-600' },
              { label: t.pending, value: result.stats.pending, color: 'text-gray-600 dark:text-gray-300' },
              { label: t.inProgress, value: result.stats.inProgress, color: 'text-blue-600' },
              { label: t.done, value: result.stats.done, color: 'text-emerald-600' },
              { label: t.highPriority, value: result.stats.highPriority, color: 'text-orange-600' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-2 text-center">
                <p className={`text-lg font-bold ${color}`}>{value}</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">{label}</p>
              </div>
            ))}
          </div>

          <div className="bg-indigo-50 dark:bg-indigo-950 rounded-lg p-3">
            <p className="text-sm text-indigo-900 dark:text-indigo-200 leading-relaxed">{result.summary}</p>
          </div>
        </>
      )}
    </div>
  );
}
