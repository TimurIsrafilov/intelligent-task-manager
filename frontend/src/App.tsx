import { TaskList } from './components/tasks/TaskList';
import { WorkloadSummary } from './components/llm/WorkloadSummary';
import { ThemeToggle } from './components/ui/ThemeToggle';
import { LanguageToggle } from './components/ui/LanguageToggle';
import { CheckSquare } from 'lucide-react';
import { useLang } from './contexts/LanguageContext';

export default function App() {
  const { t } = useLang();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 dark:bg-gray-900 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <CheckSquare size={22} className="text-blue-600" />
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t.appName}</h1>
          <span className="text-xs text-gray-400 ml-1">{t.appSubtitle}</span>
          <div className="ml-auto flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <WorkloadSummary />
        <TaskList />
      </main>
    </div>
  );
}
