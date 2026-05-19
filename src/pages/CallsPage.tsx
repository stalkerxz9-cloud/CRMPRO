import { useState } from 'react';
import {
  Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed,
  Clock, BarChart3, ChevronDown, ChevronUp, Play, User,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useStore } from '../store/useStore';
import { formatDuration, formatDateTime, getScoreColor, getInitials } from '../utils/formatters';
import type { Call } from '../types';

const STATUS_CONFIG = {
  completed: { label: 'Завершён',   color: '#34c759', bg: 'rgba(52,199,89,0.1)' },
  missed:    { label: 'Пропущен',   color: '#ff3b30', bg: 'rgba(255,59,48,0.1)' },
  active:    { label: 'Активный',   color: '#007aff', bg: 'rgba(0,122,255,0.1)' },
  pending:   { label: 'Ожидание',   color: '#ff9500', bg: 'rgba(255,149,0,0.1)' },
  failed:    { label: 'Ошибка',     color: '#ff3b30', bg: 'rgba(255,59,48,0.1)' },
};

function CallRow({ call }: { call: Call }) {
  const [expanded, setExpanded] = useState(false);
  const status = STATUS_CONFIG[call.status];
  const hasAnalysis = call.analysisStatus === 'completed' && call.analysis;

  return (
    <>
      <tr className="cursor-pointer group" onClick={() => setExpanded(!expanded)}>
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: call.type === 'incoming' ? 'rgba(0,122,255,0.1)' : 'rgba(52,199,89,0.1)' }}
            >
              {call.type === 'incoming'
                ? <PhoneIncoming className="h-4 w-4 text-[#007aff]" />
                : <PhoneOutgoing className="h-4 w-4 text-[#34c759]" />
              }
            </div>
            <div>
              <p className="text-[13px] font-medium text-[#1c1c1e]">{call.phoneNumber}</p>
              <p className="text-[11px] text-[#8e8e93]">{call.type === 'incoming' ? 'Входящий' : 'Исходящий'}</p>
            </div>
          </div>
        </td>
        <td className="px-4 py-3">
          {call.contact ? (
            <div className="flex items-center gap-2">
              <div
                className="h-7 w-7 rounded-full text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #007aff, #5856d6)' }}
              >
                {getInitials(`${call.contact.firstName} ${call.contact.lastName}`)}
              </div>
              <div>
                <p className="text-[13px] font-medium text-[#1c1c1e]">
                  {call.contact.firstName} {call.contact.lastName}
                </p>
                <p className="text-[11px] text-[#8e8e93] truncate max-w-[140px]">{call.contact.company}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[#8e8e93]">
              <User className="h-4 w-4" />
              <span className="text-[13px]">Неизвестный</span>
            </div>
          )}
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#8e8e93]" />
            <span className="text-[13px] text-[#636366]">
              {call.status === 'missed' ? '—' : formatDuration(call.duration)}
            </span>
          </div>
        </td>
        <td className="px-4 py-3">
          <p className="text-[12px] text-[#636366]">{formatDateTime(call.startedAt)}</p>
        </td>
        <td className="px-4 py-3">
          <span
            className="apple-badge text-[11px]"
            style={{ background: status.bg, color: status.color }}
          >
            {status.label}
          </span>
        </td>
        <td className="px-4 py-3">
          {hasAnalysis ? (
            <div className="flex items-center gap-2">
              <div className="w-10 h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${call.analysis!.score}%`, background: getScoreColor(call.analysis!.score) }} />
              </div>
              <span className="text-[13px] font-bold" style={{ color: getScoreColor(call.analysis!.score) }}>
                {call.analysis!.score}
              </span>
              <BarChart3 className="h-3.5 w-3.5 text-[#8e8e93]" />
            </div>
          ) : (
            <span className="text-[12px] text-[#8e8e93]">
              {call.analysisStatus === 'processing' ? 'Анализируется...' : '—'}
            </span>
          )}
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {call.recordingUrl && (
              <button className="h-7 w-7 rounded-full bg-[#007aff]/10 text-[#007aff] flex items-center justify-center hover:bg-[#007aff]/20 transition-all hover:scale-110">
                <Play className="h-3 w-3" />
              </button>
            )}
            {expanded ? <ChevronUp className="h-4 w-4 text-[#8e8e93]" /> : <ChevronDown className="h-4 w-4 text-[#8e8e93]" />}
          </div>
        </td>
      </tr>

      {expanded && hasAnalysis && (
        <tr>
          <td colSpan={7} className="bg-[#f8f9ff] p-0">
            <div className="p-4 animate-slide-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-2">Резюме</p>
                  <p className="text-[13px] text-[#1c1c1e] leading-relaxed">{call.analysis!.summary}</p>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {call.analysis!.checklistPassed.map((item) => (
                      <span key={item} className="apple-badge badge-green text-[10px]">✓ {item}</span>
                    ))}
                    {call.analysis!.checklistFailed.map((item) => (
                      <span key={item} className="apple-badge badge-red text-[10px]">✗ {item}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-2">Транскрипция</p>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {call.analysis!.transcription.slice(0, 4).map((seg, i) => (
                      <div key={i} className="flex gap-2">
                        <span className={cn(
                          'text-[10px] font-semibold uppercase flex-shrink-0 mt-0.5 w-14',
                          seg.speaker === 'operator' ? 'text-[#007aff]' : 'text-[#ff9500]'
                        )}>
                          {seg.speaker === 'operator' ? 'Оператор' : 'Клиент'}
                        </span>
                        <p className="text-[12px] text-[#636366] leading-relaxed">{seg.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export function CallsPage() {
  const { calls, makeCall } = useStore();
  const [filter, setFilter] = useState<'all' | 'incoming' | 'outgoing' | 'missed'>('all');
  const [showDialer, setShowDialer] = useState(false);
  const [dialNumber, setDialNumber] = useState('');

  const filtered = calls.filter((c) => {
    if (filter === 'incoming') return c.type === 'incoming';
    if (filter === 'outgoing') return c.type === 'outgoing';
    if (filter === 'missed')   return c.status === 'missed';
    return true;
  });

  const stats = {
    total:    calls.length,
    incoming: calls.filter((c) => c.type === 'incoming').length,
    outgoing: calls.filter((c) => c.type === 'outgoing').length,
    missed:   calls.filter((c) => c.status === 'missed').length,
  };

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-[#1c1c1e] tracking-tight">Звонки</h1>
          <p className="text-[13px] text-[#8e8e93] mt-0.5">{calls.length} звонков</p>
        </div>
        <button onClick={() => setShowDialer(!showDialer)} className="apple-btn apple-btn-success apple-btn-md">
          <Phone className="h-4 w-4" />
          Позвонить
        </button>
      </div>

      {showDialer && (
        <div className="apple-card p-4 animate-slide-in max-w-sm">
          <p className="text-[13px] font-semibold text-[#1c1c1e] mb-3">Набрать номер</p>
          <div className="flex gap-2">
            <input
              value={dialNumber}
              onChange={(e) => setDialNumber(e.target.value)}
              placeholder="+7 (999) 000-00-00"
              className="apple-input text-[13px] flex-1"
              onKeyDown={(e) => e.key === 'Enter' && dialNumber && makeCall(dialNumber)}
            />
            <button
              onClick={() => { if (dialNumber) { makeCall(dialNumber); setShowDialer(false); setDialNumber(''); } }}
              className="apple-btn apple-btn-success apple-btn-sm"
            >
              <Phone className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Всего',        value: stats.total,    color: '#007aff' },
          { label: 'Входящие',     value: stats.incoming, color: '#34c759' },
          { label: 'Исходящие',    value: stats.outgoing, color: '#5856d6' },
          { label: 'Пропущенные', value: stats.missed,   color: '#ff3b30' },
        ].map(({ label, value, color }) => (
          <div key={label} className="apple-card p-4 text-center">
            <p className="text-[24px] font-bold" style={{ color }}>{value}</p>
            <p className="text-[12px] text-[#636366] mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {(['all', 'incoming', 'outgoing', 'missed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'px-3 py-1.5 rounded-[10px] text-[12px] font-medium transition-all',
              filter === f ? 'bg-[#007aff] text-white' : 'bg-black/[0.05] text-[#636366] hover:bg-black/10'
            )}
          >
            {f === 'all' ? 'Все' : f === 'incoming' ? 'Входящие' : f === 'outgoing' ? 'Исходящие' : 'Пропущенные'}
          </button>
        ))}
      </div>

      <div className="apple-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/[0.06] bg-[#f8f8f8]">
                {['Звонок', 'Контакт', 'Длительность', 'Время', 'Статус', 'Оценка', ''].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04]">
              {filtered.map((call) => <CallRow key={call.id} call={call} />)}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center">
                    <PhoneMissed className="h-8 w-8 text-[#8e8e93] mx-auto mb-2 opacity-40" />
                    <p className="text-[13px] text-[#636366]">Нет звонков</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
