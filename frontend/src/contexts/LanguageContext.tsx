import { createContext, useContext, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'ru';

const translations = {
  en: {
    appName: 'Task Manager',
    appSubtitle: 'with AI Assistant',
    // Workload
    workloadTitle: 'Workload Summary',
    generateSummary: 'Generate AI Summary',
    refresh: 'Refresh',
    total: 'Total',
    overdue: 'Overdue',
    pending: 'Pending',
    inProgress: 'In Progress',
    done: 'Done',
    highPriority: 'High Priority',
    // Tasks
    newTask: 'New Task',
    noTasksFound: 'No tasks found.',
    createFirstTask: 'Create your first task',
    failedToLoad: 'Failed to load tasks. Please try again.',
    // Filters
    searchPlaceholder: 'Search tasks...',
    allStatuses: 'All statuses',
    allPriorities: 'All priorities',
    clear: 'Clear',
    // Status
    statusPending: 'Pending',
    statusInProgress: 'In Progress',
    statusDone: 'Done',
    // Priority
    priorityLow: 'Low',
    priorityMedium: 'Medium',
    priorityHigh: 'High',
    // Card
    aiTools: 'AI Tools',
    overdueBadge: 'OVERDUE',
    due: 'Due',
    edit: 'Edit',
    delete: 'Delete',
    // Form
    titleLabel: 'Title *',
    titleRequired: 'Title is required',
    titlePlaceholder: 'Task title',
    descriptionLabel: 'Description',
    descriptionPlaceholder: 'Optional description',
    priorityLabel: 'Priority *',
    statusLabel: 'Status',
    dueDateLabel: 'Due Date',
    cancel: 'Cancel',
    saveChanges: 'Save Changes',
    createTask: 'Create Task',
    createTaskTitle: 'Create Task',
    editTaskTitle: 'Edit Task',
    // Delete confirm
    deleteTaskTitle: 'Delete task',
    deleteConfirm: (title: string) =>
      `Are you sure you want to delete "${title}"? This action cannot be undone.`,
    confirmDelete: 'Delete',
    // LLM panel
    categorize: 'Categorize',
    decompose: 'Decompose',
    suggestPriority: 'Priority',
    // Categorization
    smartCategorization: 'Smart Categorization',
    suggest: 'Suggest',
    suggested: 'Suggested',
    apply: 'Apply',
    dismiss: 'Dismiss',
    // Decomposition
    taskDecomposition: 'Task Decomposition',
    decomposeCta: 'Decompose',
    createSubtasks: 'Create subtasks',
    // Priority
    prioritySuggestion: 'Priority Suggestion',
    // subtasks count
    subtasksCreated: (n: number) => `${n} subtask${n !== 1 ? 's' : ''} created`,
    categoryApplied: 'Category applied',
    priorityApplied: 'Priority applied',
    taskCreated: 'Task created',
    taskUpdated: 'Task updated',
    taskDeleted: 'Task deleted',
    // Drawer
    taskDetails: 'Task Details',
    editTask: 'Edit',
    createdAtLabel: 'Created',
    subtasksSection: 'Subtasks',
    parentTaskLabel: 'Parent task',
    noSubtasks: 'No subtasks yet.',
    // Comments
    comments: 'Comments',
    addCommentPlaceholder: 'Write a comment...',
    postComment: 'Post',
    noComments: 'No comments yet.',
    deleteComment: 'Delete',
    // Views
    viewTile: 'Tile',
    viewList: 'List',
    viewCanvas: 'Canvas',
    noHierarchyConnections: 'No parent-child connections yet. Use AI Decompose on a task to build the hierarchy.',
    subtasksOf: (n: number) => `${n} subtask${n === 1 ? '' : 's'}`,
    showSubtasks: 'Show subtasks',
    hideSubtasks: 'Hide subtasks',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetView: 'Reset view',
    minimap: 'Minimap',
    scrollDragHint: 'Scroll · Drag to pan',
    // Stats bar
    statsActive: 'active',
    statsDone: 'done',
    statsOverdue: 'overdue',
    statsHighPriority: 'high priority',
    statsOf: 'of',
    statsTasks: 'tasks',
  },
  ru: {
    appName: 'Менеджер задач',
    appSubtitle: 'с ИИ-ассистентом',
    workloadTitle: 'Сводка нагрузки',
    generateSummary: 'Сгенерировать сводку',
    refresh: 'Обновить',
    total: 'Всего',
    overdue: 'Просрочено',
    pending: 'Ожидает',
    inProgress: 'В работе',
    done: 'Готово',
    highPriority: 'Высокий приор.',
    newTask: 'Новая задача',
    noTasksFound: 'Задачи не найдены.',
    createFirstTask: 'Создать первую задачу',
    failedToLoad: 'Не удалось загрузить задачи. Попробуйте снова.',
    searchPlaceholder: 'Поиск задач...',
    allStatuses: 'Все статусы',
    allPriorities: 'Все приоритеты',
    clear: 'Сбросить',
    statusPending: 'Ожидает',
    statusInProgress: 'В работе',
    statusDone: 'Готово',
    priorityLow: 'Низкий',
    priorityMedium: 'Средний',
    priorityHigh: 'Высокий',
    aiTools: 'ИИ-инструменты',
    overdueBadge: 'ПРОСРОЧЕНО',
    due: 'Срок',
    edit: 'Изменить',
    delete: 'Удалить',
    titleLabel: 'Название *',
    titleRequired: 'Название обязательно',
    titlePlaceholder: 'Название задачи',
    descriptionLabel: 'Описание',
    descriptionPlaceholder: 'Необязательное описание',
    priorityLabel: 'Приоритет *',
    statusLabel: 'Статус',
    dueDateLabel: 'Срок выполнения',
    cancel: 'Отмена',
    saveChanges: 'Сохранить',
    createTask: 'Создать задачу',
    createTaskTitle: 'Создать задачу',
    editTaskTitle: 'Редактировать задачу',
    deleteTaskTitle: 'Удалить задачу',
    deleteConfirm: (title: string) =>
      `Вы уверены, что хотите удалить «${title}»? Это действие необратимо.`,
    confirmDelete: 'Удалить',
    categorize: 'Категория',
    decompose: 'Разбить',
    suggestPriority: 'Приоритет',
    smartCategorization: 'Умная категоризация',
    suggest: 'Предложить',
    suggested: 'Предложено',
    apply: 'Применить',
    dismiss: 'Отклонить',
    taskDecomposition: 'Декомпозиция задачи',
    decomposeCta: 'Разбить',
    createSubtasks: 'Создать подзадачи',
    prioritySuggestion: 'Предложение приоритета',
    subtasksCreated: (n: number) => `Создано подзадач: ${n}`,
    categoryApplied: 'Категория применена',
    priorityApplied: 'Приоритет применён',
    taskCreated: 'Задача создана',
    taskUpdated: 'Задача обновлена',
    taskDeleted: 'Задача удалена',
    // Drawer
    taskDetails: 'Детали задачи',
    editTask: 'Редактировать',
    createdAtLabel: 'Создано',
    subtasksSection: 'Подзадачи',
    parentTaskLabel: 'Родительская задача',
    noSubtasks: 'Подзадач пока нет.',
    // Comments
    comments: 'Комментарии',
    addCommentPlaceholder: 'Написать комментарий...',
    postComment: 'Отправить',
    noComments: 'Комментариев пока нет.',
    deleteComment: 'Удалить',
    // Views
    viewTile: 'Плитки',
    viewList: 'Список',
    viewCanvas: 'Граф',
    noHierarchyConnections: 'Связей пока нет. Используйте ИИ-декомпозицию задачи, чтобы создать иерархию.',
    subtasksOf: (n: number) => `${n} подзадач${n === 1 ? 'а' : n < 5 ? 'и' : ''}`,
    showSubtasks: 'Показать подзадачи',
    hideSubtasks: 'Скрыть подзадачи',
    zoomIn: 'Приблизить',
    zoomOut: 'Отдалить',
    resetView: 'Сбросить вид',
    minimap: 'Мини-карта',
    scrollDragHint: 'Колесо — зум · Drag — перемещение',
    // Stats bar
    statsActive: 'активных',
    statsDone: 'выполнено',
    statsOverdue: 'просрочено',
    statsHighPriority: 'высокий приоритет',
    statsOf: 'из',
    statsTasks: 'задач',
  },
} as const;

export type Translations = typeof translations.en;

interface LanguageContextValue {
  lang: Lang;
  t: Translations;
  setLang: (l: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('lang');
    if (saved === 'en' || saved === 'ru') return saved;
    return navigator.language.startsWith('ru') ? 'ru' : 'en';
  });

  const setLang = (l: Lang) => {
    localStorage.setItem('lang', l);
    setLangState(l);
  };

  return (
    <LanguageContext.Provider value={{ lang, t: translations[lang] as Translations, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
}
