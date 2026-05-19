import { useState } from 'react';
import {
  Phone, Users, CheckCircle, FileText, Upload, MessageSquare, Mail, Send,
  Plus, Trash2, Clock, AlertCircle,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useStore } from '../store/useStore';
import { formatTimeAgo, formatDateTime } from '../utils/formatters';
import { ActivityForm } from '../components/ActivityForm';
import type { ActivityType, TaskPriority } from '../types';

const TYPE_CONFIG: Record<ActivityType, { icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; label: string; color: string; bg: string }> = {
  call:      { icon: Phone,         label: 'Звонок',       color: '#007aff', bg: 'rgba(0,122,255,0.1)' },
  meeting:   { icon: Users,         label: 'Встреча',      color: '#34c759', bg: 'rgba(52,199,89,0.1)' },
  task:      { icon: CheckCircle,   label: 'Задача',       color: '#ff9500', bg: 'rgba(255,149,0,0.1)' },
  note:      { icon: FileText,      label: 'Заметка',      color: '#636366', bg: 'rgba(99,99,102,0.1)' },
  import:    { icon: Upload,        label: 'Импорт',       color: '#af52de', bg: 'rgba(175,82,222,0.1)' },
  system:    { icon: CheckCircle,   label: 'Система',      color: '#8e8e93', bg: 'rgba(142,142,147,0.1)' },
  telegram:  { icon: Send,          label: 'Telegram',     color: '#32ade6', bg: 'rgba(50,173,230,0.1)' },
  email:     { icon: Mail,          label: 'Email',        color: '#ff9500', bg: 'rgba(255,149,0,0.1)' },
  whatsapp:  { icon: MessageSquare, label: 'WhatsApp',     color: '#34c759', bg: 'rgba(52,199,89,0.1)' },
};

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  high: '#ff3b30', medium: '#ff9500', low: '#34c759',
};
const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'Высокий', medium: 'Средний', low: 'Низкий',
};

type FilterType = 'all' | 'pending' | 'completed' | ActivityType;

export function ActivitiesPage() {
  const { activities, contacts, updateActivity, deleteActivity, addActivity, currentUser } = useStore();
  const [filter, setFilter] = useState<FilterType>('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState('');

  const filtered = activities
    .filter((a) => {
      if (filter === 'pending')   return !a.completed;
      if (filter === 'completed') return a.completed;
      if (filter === 'all')       return true;
      return a.type === filter;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleSave = (data: {
    type: ActivityType;
    title: string;
    description: string;
    dueDate?: string;
    priority: TaskPriority;
  }) => {
    if (!selectedContactId) return;
    addActivity({
      contactId:   selectedContactId,
      userId:      currentUser?.id ?? 'u1',
      user:        currentUser ?? undefined,
      type:        data.type,
      title:       data.title,
      description: data.description,
      dueDate:     data.dueDate,
      priority:    data.priority,
      completed:   false,
    });
    setShowForm(false);
    setSelectedContactId('');
  };

  const pendingCount   = activities.filter((a) => !a.completed && a.type === 'task').length;
  const overdueCount   = activities.filter((a) => a.dueDate && !a.completed && new Date(a.dueDate) < new Date()).length;
  const completedCount = activities.filter((a) => a.completed).length;
  const importCount    = activities.filter((a) => a.type === 'import').length;

  const filterBtns: { id: FilterType; label: string }[] = [
    { id: 'all',       label: 'Все' },
    { id: 'pending',   label: 'Активные' },
    { id: 'completed', label: 'Выполненные' },
    { id: 'call',      label: 'Звонки' },
    { id: 'meeting',   label: 'Встречи' },
    { id: 'task',      label: 'Задачи' },
    { id: 'note',      label: 'Заметки' },
    { id: 'import',    label: 'Импорты' },
  ];

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-[#1c1c1e] tracking-tight">Активности</h1>
          <p className="text-[13px] text-[#8e8e93] mt-0.5">{activities.length} записей</p>
        </div>
        <button onClick={() => setShowForm(true)} className="apple-btn apple-btn-primary apple-btn-md">
          <Plus className="h-4 w-4" />
          Добавить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Задачи (ожид.)', value: pendingCount,   color: '#ff9500' },
          { label: 'Просрочено',     value: overdueCount,   color: '#ff3b30' },
          { label: 'Выполнено',      value: completedCount, color: '#34c759' },
          { label: 'Из Excel',       value: importCount,    color: '#af52de' },
        ].map(({ label, value, color }) => (
          <div key={label} className="apple-card p-4 text-center">
            <p className="text-[24px] font-bold" style={{ color }}>{value}</p>
            <p className="text-[12px] text-[#636366] mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Add form */}
      {showForm && (
        <div className="space-y-3">
          <div>
            <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">
              Контакт *
            </label>
            <select
              value={selectedContactId}
              onChange={(e) => setSelectedContactId(e.target.value)}
              className="apple-input text-[13px]"
            >
              <option value="">Выберите контакт...</option>
              {contacts.map(c => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName} {c.company ? `(${c.company})` : ''}
                </option>
              ))}
            </select>
          </div>
          {selectedContactId && (
            <ActivityForm
              onSave={handleSave}
              onCancel={() => { setShowForm(false); setSelectedContactId(''); }}
            />
          )}
          {!selectedContactId && (
            <button
              onClick={() => { setShowForm(false); setSelectedContactId(''); }}
              className="apple-btn apple-btn-ghost apple-btn-sm"
            >
              Отмена
            </button>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-1.5 flex-wrap">
        {filterBtns.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              'px-3 py-1.5 rounded-[10px] text-[12px] font-medium transition-all',
              filter === f.id ? 'bg-[#007aff] text-white' : 'bg-black/[0.05] text-[#636366] hover:bg-black/10'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Activity list */}
      <div className="space-y-2">
        {filtered.map((act) => {
          const conf = TYPE_CONFIG[act.type] ?? TYPE_CONFIG.system;
          const Icon = conf.icon;
          const contact = contacts.find((c) => c.id === act.contactId);
          const isOverdue = act.dueDate && !act.completed && new Date(act.dueDate) < new Date();

          return (
            <div
              key={act.id}
              className={cn(
                'apple-card p-4 flex gap-3',
                isOverdue && 'border-[#ff3b30]/20'
              )}
            >
              {/* Type icon */}
              <div
                className="h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: conf.bg }}
              >
                <Icon className="h-4 w-4" style={{ color: conf.color }} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="apple-badge text-[10px]"
                        style={{ background: conf.bg, color: conf.color }}
                      >
                        {conf.label}
                      </span>
                      {act.title && (
                        <span className="text-[13px] font-semibold text-[#1c1c1e] truncate">{act.title}</span>
                      )}
                      {act.type === 'task' && (
                        <span className="apple-badge text-[10px]" style={{ background: `${PRIORITY_COLORS[act.priority]}15`, color: PRIORITY_COLORS[act.priority] }}>
                          {PRIORITY_LABELS[act.priority]}
                        </span>
                      )}
                      {act.completed && (
                        <span className="apple-badge badge-green text-[10px]">✓ Выполнено</span>
                      )}
                    </div>
                    {contact && (
                      <p className="text-[12px] text-[#007aff] mt-0.5">
                        {contact.firstName} {contact.lastName}
                        {contact.company && ` · ${contact.company}`}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] text-[#8e8e93] flex-shrink-0">{formatTimeAgo(act.createdAt)}</span>
                </div>

                <p className="text-[12px] text-[#636366] mt-1 leading-relaxed">{act.description}</p>

                {act.dueDate && (
                  <div className="flex items-center gap-1 mt-1.5">
                    {isOverdue ? <AlertCircle className="h-3.5 w-3.5 text-[#ff3b30]" /> : <Clock className="h-3.5 w-3.5 text-[#8e8e93]" />}
                    <span className={cn('text-[11px] font-medium', isOverdue ? 'text-[#ff3b30]' : 'text-[#8e8e93]')}>
                      {formatDateTime(act.dueDate)}
                    </span>
                  </div>
                )}

                {/* Import metadata */}
                {act.type === 'import' && act.metadata && (
                  <div className="mt-2 p-2 bg-[#f5f0ff] rounded-[8px]">
                    <p className="text-[11px] text-[#af52de] font-medium">
                      Файл: {String(act.metadata.fileName ?? '')}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-1 flex-shrink-0">
                {act.type === 'task' && !act.completed && (
                  <button
                    onClick={() => updateActivity(act.id, { completed: true })}
                    className="h-7 w-7 rounded-full bg-[#34c759]/10 text-[#34c759] flex items-center justify-center hover:bg-[#34c759]/20 transition-all"
                    title="Выполнено"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  onClick={() => deleteActivity(act.id)}
                  className="h-7 w-7 rounded-full bg-black/[0.04] text-[#8e8e93] flex items-center justify-center hover:bg-[#ff3b30]/10 hover:text-[#ff3b30] transition-all"
                  title="Удалить"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="apple-card p-10 text-center">
            <CheckCircle className="h-10 w-10 text-[#8e8e93] mx-auto mb-3 opacity-40" />
            <p className="text-[14px] font-medium text-[#636366]">Нет активностей</p>
            <p className="text-[12px] text-[#8e8e93] mt-1">Добавьте первую активность</p>
          </div>
        )}
      </div>
    </div>
  );
}
