import { useState } from 'react';
import { Tag, GitFork, TrendingUp } from 'lucide-react';
import type { Task } from '../../types';
import { useLang } from '../../contexts/LanguageContext';
import { CategorizationWidget } from './CategorizationWidget';
import { DecompositionWidget } from './DecompositionWidget';
import { PriorityWidget } from './PriorityWidget';

interface LLMPanelProps {
  task: Task;
}

type ActiveTool = 'categorize' | 'decompose' | 'priority' | null;

export function LLMPanel({ task }: LLMPanelProps) {
  const [active, setActive] = useState<ActiveTool>(null);
  const { t } = useLang();

  const toggle = (tool: ActiveTool) => setActive((prev) => (prev === tool ? null : tool));

  return (
    <div className="border-t border-gray-100 dark:border-gray-700 pt-3 space-y-3">
      {/* Tool buttons */}
      <div className="flex gap-2 flex-wrap">
        <button
          className={`btn text-xs py-1 px-2 ${active === 'categorize' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => toggle('categorize')}
        >
          <Tag size={12} /> {t.categorize}
        </button>
        <button
          className={`btn text-xs py-1 px-2 ${active === 'decompose' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => toggle('decompose')}
        >
          <GitFork size={12} /> {t.decompose}
        </button>
        <button
          className={`btn text-xs py-1 px-2 ${active === 'priority' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => toggle('priority')}
        >
          <TrendingUp size={12} /> {t.suggestPriority}
        </button>
      </div>

      {/* Active widget */}
      {active === 'categorize' && <CategorizationWidget task={task} />}
      {active === 'decompose' && <DecompositionWidget task={task} />}
      {active === 'priority' && <PriorityWidget task={task} />}
    </div>
  );
}
