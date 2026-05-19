import { Phone, Users, CheckCircle, FileText, Upload, MessageSquare, Mail, Send } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatTimeAgo, formatDateTime } from '../utils/formatters';
import { cn } from '../utils/cn';
import type { Activity, ActivityType } from '../types';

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

function ActivityItem({ act }: { act: Activity }) {
  const conf = TYPE_CONFIG[act.type] ?? TYPE_CONFIG.system;
  const Icon = conf.icon;

  return (
    <div className="flex gap-3 animate-slide-in">
      {/* Icon */}
      <div className="flex-shrink-0 flex flex-col items-center">
        <div
          className="h-8 w-8 rounded-full flex items-center justify-center"
          style={{ background: conf.bg }}
        >
          <Icon className="h-3.5 w-3.5" style={{ color: conf.color }} />
        </div>
        <div className="flex-1 w-px bg-black/[0.06] mt-2" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pb-4">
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
              {act.completed && (
                <span className="apple-badge badge-green text-[10px]">✓ Выполнено</span>
              )}
            </div>
          </div>
          <span className="text-[11px] text-[#8e8e93] flex-shrink-0">{formatTimeAgo(act.createdAt)}</span>
        </div>

        <p className="text-[12px] text-[#636366] mt-1 leading-relaxed">{act.description}</p>

        {act.dueDate && (
          <p className={cn(
            'text-[11px] mt-1.5 font-medium',
            new Date(act.dueDate) < new Date() && !act.completed
              ? 'text-[#ff3b30]'
              : 'text-[#8e8e93]'
          )}>
            📅 {formatDateTime(act.dueDate)}
          </p>
        )}

        {/* Metadata for import */}
        {act.type === 'import' && act.metadata && (
          <div className="mt-2 p-2 bg-[#f5f0ff] rounded-[8px]">
            <p className="text-[11px] text-[#af52de] font-medium">
              Файл: {String(act.metadata.fileName ?? '')}
            </p>
            {Array.isArray(act.metadata.fields) && (
              <p className="text-[11px] text-[#636366] mt-0.5">
                Поля: {(act.metadata.fields as string[]).join(', ')}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function Timeline({ contactId }: { contactId: string }) {
  const activities = useStore((s) => s.getActivitiesByContact(contactId));
  const sorted = [...activities].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (sorted.length === 0) {
    return (
      <div className="py-10 text-center text-[#8e8e93]">
        <CheckCircle className="h-8 w-8 mx-auto mb-2 opacity-30" />
        <p className="text-[13px]">Нет активностей</p>
      </div>
    );
  }

  return (
    <div className="space-y-0 pt-2">
      {sorted.map((act) => (
        <ActivityItem key={act.id} act={act} />
      ))}
    </div>
  );
}
