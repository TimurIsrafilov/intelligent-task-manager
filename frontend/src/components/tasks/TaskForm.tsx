import { useForm } from 'react-hook-form';
import type { Task, CreateTaskInput, Priority, Status } from '../../types';
import { useLang } from '../../contexts/LanguageContext';
import { Spinner } from '../ui/Spinner';

interface TaskFormProps {
  defaultValues?: Partial<Task>;
  onSubmit: (data: CreateTaskInput) => void;
  onCancel: () => void;
  isLoading: boolean;
}

interface FormValues {
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  dueDate: string;
}

export function TaskForm({ defaultValues, onSubmit, onCancel, isLoading }: TaskFormProps) {
  const { t } = useLang();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: defaultValues?.title ?? '',
      description: defaultValues?.description ?? '',
      priority: defaultValues?.priority ?? 'MEDIUM',
      status: defaultValues?.status ?? 'PENDING',
      dueDate: defaultValues?.dueDate
        ? new Date(defaultValues.dueDate).toISOString().split('T')[0]
        : '',
    },
  });

  const submit = (values: FormValues) => {
    onSubmit({
      title: values.title,
      description: values.description || undefined,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <div>
        <label className="label">{t.titleLabel}</label>
        <input
          className="input"
          {...register('title', { required: t.titleRequired })}
          placeholder={t.titlePlaceholder}
        />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label className="label">{t.descriptionLabel}</label>
        <textarea
          className="input"
          rows={3}
          {...register('description')}
          placeholder={t.descriptionPlaceholder}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">{t.priorityLabel}</label>
          <select className="input" {...register('priority')}>
            <option value="LOW">{t.priorityLow}</option>
            <option value="MEDIUM">{t.priorityMedium}</option>
            <option value="HIGH">{t.priorityHigh}</option>
          </select>
        </div>

        <div>
          <label className="label">{t.statusLabel}</label>
          <select className="input" {...register('status')}>
            <option value="PENDING">{t.statusPending}</option>
            <option value="IN_PROGRESS">{t.statusInProgress}</option>
            <option value="DONE">{t.statusDone}</option>
          </select>
        </div>
      </div>

      <div>
        <label className="label">{t.dueDateLabel}</label>
        <input className="input" type="date" {...register('dueDate')} />
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={isLoading}>
          {t.cancel}
        </button>
        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading && <Spinner size={14} />}
          {defaultValues?.id ? t.saveChanges : t.createTask}
        </button>
      </div>
    </form>
  );
}
