import { useState } from 'react';
import { Wand2, Check, X, Pencil } from 'lucide-react';
import type { Task, DecompositionResult } from '../../types';
import { useLLMDecompose, useLLMApplyDecomposition } from '../../hooks/useTasks';
import { useLang } from '../../contexts/LanguageContext';
import { Spinner } from '../ui/Spinner';

interface DecompositionWidgetProps {
  task: Task;
}

export function DecompositionWidget({ task }: DecompositionWidgetProps) {
  const [result, setResult] = useState<DecompositionResult | null>(null);
  const [editableSubtasks, setEditableSubtasks] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);

  const decomposeMutation = useLLMDecompose();
  const applyMutation = useLLMApplyDecomposition();
  const { t } = useLang();

  const handleSuggest = () => {
    decomposeMutation.mutate(task.id, {
      onSuccess: (res) => {
        setResult(res);
        setEditableSubtasks(res.subtasks);
      },
    });
  };

  const handleApply = () => {
    const subtasks = editableSubtasks.filter((s) => s.trim());
    applyMutation.mutate(
      { taskId: task.id, subtasks },
      { onSuccess: () => { setResult(null); setEditing(false); } },
    );
  };

  const updateSubtask = (idx: number, val: string) => {
    setEditableSubtasks((prev) => prev.map((s, i) => (i === idx ? val : s)));
  };

  const removeSubtask = (idx: number) => {
    setEditableSubtasks((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="bg-green-50 dark:bg-green-950 rounded-lg p-3 space-y-2 text-sm">
      <div className="flex items-center justify-between">
        <span className="font-medium text-green-800 dark:text-green-200">{t.taskDecomposition}</span>
        {!result && (
          <button
            className="btn-primary text-xs py-1"
            onClick={handleSuggest}
            disabled={decomposeMutation.isPending}
          >
            {decomposeMutation.isPending ? <Spinner size={12} /> : <Wand2 size={12} />}
            {t.decomposeCta}
          </button>
        )}
      </div>

      {result && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500 dark:text-gray-400">{result.reasoning}</p>
          <ul className="space-y-1">
            {editableSubtasks.map((subtask, idx) => (
              <li key={idx} className="flex items-center gap-2">
                {editing ? (
                  <>
                    <input
                      className="input text-xs flex-1 py-1"
                      value={subtask}
                      onChange={(e) => updateSubtask(idx, e.target.value)}
                    />
                    <button
                      className="text-red-400 hover:text-red-600"
                      onClick={() => removeSubtask(idx)}
                    >
                      <X size={12} />
                    </button>
                  </>
                ) : (
                  <span className="bg-white dark:bg-gray-800 rounded px-2 py-1 border border-green-200 dark:border-green-800 flex-1 text-gray-700 dark:text-gray-300">
                    {subtask}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button
              className="btn-primary text-xs py-1 flex-1"
              onClick={handleApply}
              disabled={applyMutation.isPending || editableSubtasks.filter((s) => s.trim()).length === 0}
            >
              {applyMutation.isPending ? <Spinner size={12} /> : <Check size={12} />}
              {t.createSubtasks}
            </button>
            <button
              className="btn-secondary text-xs py-1"
              onClick={() => setEditing((v) => !v)}
            >
              <Pencil size={12} /> {editing ? 'Done' : 'Edit'}
            </button>
            <button className="btn-secondary text-xs py-1" onClick={() => setResult(null)}>
              <X size={12} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
