import { useState } from 'react';
import type { ActivityType, TaskPriority } from '../types';

interface ActivityFormProps {
  onSave: (data: {
    type: ActivityType;
    title: string;
    description: string;
    dueDate?: string;
    priority: TaskPriority;
  }) => void;
  onCancel: () => void;
}

const TYPES: { value: ActivityType; label: string }[] = [
  { value: 'call',    label: 'Звонок' },
  { value: 'meeting', label: 'Встреча' },
  { value: 'task',    label: 'Задача' },
  { value: 'note',    label: 'Заметка' },
];

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: 'low',    label: 'Низкий' },
  { value: 'medium', label: 'Средний' },
  { value: 'high',   label: 'Высокий' },
];

export function ActivityForm({ onSave, onCancel }: ActivityFormProps) {
  const [type, setType] = useState<ActivityType>('task');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    onSave({ type, title, description, dueDate: dueDate || undefined, priority });
  };

  return (
    <form onSubmit={handleSubmit} className="apple-card p-4 space-y-3 animate-slide-in">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-1">Тип</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ActivityType)}
            className="apple-input text-[13px] h-9"
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-1">Приоритет</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="apple-input text-[13px] h-9"
          >
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-1">Заголовок</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Заголовок активности"
          className="apple-input text-[13px]"
        />
      </div>
      <div>
        <label className="block text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-1">Описание *</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Описание..."
          rows={3}
          required
          className="apple-input text-[13px] resize-none"
        />
      </div>
      {(type === 'task' || type === 'meeting') && (
        <div>
          <label className="block text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-1">Дедлайн</label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="apple-input text-[13px]"
          />
        </div>
      )}
      <div className="flex gap-2">
        <button type="submit" className="apple-btn apple-btn-primary apple-btn-sm flex-1">Сохранить</button>
        <button type="button" onClick={onCancel} className="apple-btn apple-btn-ghost apple-btn-sm">Отмена</button>
      </div>
    </form>
  );
}
