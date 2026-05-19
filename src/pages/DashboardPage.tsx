import { Users, Phone, TrendingUp, MessageSquare, PhoneIncoming, PhoneMissed } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useStore } from '../store/useStore';
import { MOCK_DASHBOARD_STATS, MOCK_CALLS_BY_DAY, MOCK_MANAGER_STATS } from '../data/mockData';
import { formatDuration, getScoreColor, getInitials } from '../utils/formatters';

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <div className="apple-card p-5 animate-slide-up">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-semibold text-[#8e8e93] uppercase tracking-wider">{label}</p>
          <p className="text-[28px] font-bold text-[#1c1c1e] mt-1 tracking-tight">{value}</p>
          {sub && <p className="text-[12px] text-[#8e8e93] mt-0.5">{sub}</p>}
        </div>
        <div className="h-10 w-10 rounded-[12px] flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { contacts, calls, messages } = useStore();
  const stats = MOCK_DASHBOARD_STATS;

  const todayCalls = calls.filter((c) => {
    const d = new Date(c.startedAt);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length;

  const unreadMessages = messages.filter(m => !m.read && m.direction === 'inbound').length;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-[22px] font-bold text-[#1c1c1e] tracking-tight">Дашборд</h1>
        <p className="text-[13px] text-[#8e8e93] mt-0.5">Обзор ключевых показателей CRM</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Контакты" value={contacts.length} sub={`всего ${contacts.length}`} color="#007aff" />
        <StatCard icon={Phone} label="Звонков сегодня" value={todayCalls} sub={`всего ${calls.length}`} color="#34c759" />
        <StatCard icon={TrendingUp} label="Конверсия" value={`${stats.conversionRate}%`} sub="за последний месяц" color="#ff9500" />
        <StatCard icon={MessageSquare} label="Непрочитанных" value={unreadMessages} sub="сообщений" color="#af52de" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="apple-card p-5">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Звонки по дням</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MOCK_CALLS_BY_DAY} barSize={8} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 12 }} />
              <Bar dataKey="incoming" name="Входящие" fill="#007aff" radius={[3, 3, 0, 0]} />
              <Bar dataKey="outgoing" name="Исходящие" fill="#34c759" radius={[3, 3, 0, 0]} />
              <Bar dataKey="missed" name="Пропущенные" fill="#ff3b30" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="apple-card p-5">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Активности по дням</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MOCK_CALLS_BY_DAY}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 12 }} />
              <Line type="monotone" dataKey="incoming" name="Входящие" stroke="#007aff" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="outgoing" name="Исходящие" stroke="#34c759" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="apple-card p-5">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Статистика звонков</h2>
          <div className="space-y-3">
            {[
              { icon: PhoneIncoming, label: 'Входящие',    value: calls.filter((c) => c.type === 'incoming').length, color: '#007aff' },
              { icon: Phone,         label: 'Исходящие',   value: calls.filter((c) => c.type === 'outgoing').length, color: '#34c759' },
              { icon: PhoneMissed,   label: 'Пропущенные', value: calls.filter((c) => c.status === 'missed').length,  color: '#ff3b30' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full flex items-center justify-center" style={{ background: `${color}15` }}>
                    <Icon className="h-3.5 w-3.5" style={{ color }} />
                  </div>
                  <span className="text-[13px] text-[#636366]">{label}</span>
                </div>
                <span className="text-[14px] font-bold text-[#1c1c1e]">{value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-black/[0.04]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#8e8e93]">Ср. длительность</span>
              <span className="text-[13px] font-semibold text-[#1c1c1e]">{formatDuration(stats.avgCallDuration)}</span>
            </div>
          </div>
        </div>

        {/* Managers */}
        <div className="apple-card p-5 lg:col-span-2">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Менеджеры</h2>
          <div className="space-y-3">
            {MOCK_MANAGER_STATS.map((m) => {
              const color = getScoreColor(m.avgScore);
              return (
                <div key={m.userId} className="flex items-center gap-3">
                  <div
                    className="h-8 w-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${color}, ${color}aa)` }}
                  >
                    {getInitials(m.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[13px] font-medium text-[#1c1c1e] truncate">{m.name}</span>
                      <span className="text-[12px] font-bold" style={{ color }}>{m.avgScore}%</span>
                    </div>
                    <div className="h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${m.avgScore}%`, background: color }} />
                    </div>
                    <p className="text-[11px] text-[#8e8e93] mt-0.5">{m.totalCalls} звонков · {m.conversionRate}% конверсия</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
