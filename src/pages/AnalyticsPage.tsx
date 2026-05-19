import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useStore } from '../store/useStore';
import { MOCK_CALLS_BY_DAY, MOCK_MANAGER_STATS } from '../data/mockData';
import { getInitials, getScoreColor } from '../utils/formatters';

const PIE_COLORS = ['#007aff', '#34c759', '#ff3b30', '#ff9500', '#af52de'];

export function AnalyticsPage() {
  const { calls, contacts, activities, messages } = useStore();

  const callsByType = [
    { name: 'Входящие',    value: calls.filter((c) => c.type === 'incoming').length },
    { name: 'Исходящие',   value: calls.filter((c) => c.type === 'outgoing').length },
    { name: 'Пропущенные', value: calls.filter((c) => c.status === 'missed').length },
  ];

  const contactsBySource = Object.entries(
    contacts.reduce((acc, c) => {
      const src = c.source ?? 'Не указан';
      acc[src] = (acc[src] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  )
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const activitiesByType = [
    { name: 'Звонки',   value: activities.filter((a) => a.type === 'call').length },
    { name: 'Встречи',  value: activities.filter((a) => a.type === 'meeting').length },
    { name: 'Задачи',   value: activities.filter((a) => a.type === 'task').length },
    { name: 'Заметки',  value: activities.filter((a) => a.type === 'note').length },
    { name: 'Telegram', value: activities.filter((a) => a.type === 'telegram').length },
    { name: 'Email',    value: activities.filter((a) => a.type === 'email').length },
    { name: 'Импорты',  value: activities.filter((a) => a.type === 'import').length },
  ];

  const messagesByChannel = [
    { name: 'Telegram',  value: messages.filter(m => m.channel === 'telegram').length, color: '#32ade6' },
    { name: 'Email',     value: messages.filter(m => m.channel === 'email').length,    color: '#ff9500' },
    { name: 'WhatsApp',  value: messages.filter(m => m.channel === 'whatsapp').length, color: '#34c759' },
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-[22px] font-bold text-[#1c1c1e] tracking-tight">Аналитика</h1>
        <p className="text-[13px] text-[#8e8e93] mt-0.5">Статистика и показатели CRM</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего контактов',   value: contacts.length,   color: '#007aff' },
          { label: 'Всего звонков',     value: calls.length,      color: '#34c759' },
          { label: 'Сообщений',         value: messages.length,   color: '#32ade6' },
          { label: 'Всего активностей', value: activities.length, color: '#af52de' },
        ].map(({ label, value, color }) => (
          <div key={label} className="apple-card p-5 text-center">
            <p className="text-[32px] font-bold" style={{ color }}>{value}</p>
            <p className="text-[13px] text-[#636366] mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="apple-card p-5">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Звонки по дням</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={MOCK_CALLS_BY_DAY}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 12 }} />
              <Legend />
              <Line type="monotone" dataKey="incoming" name="Входящие" stroke="#007aff" strokeWidth={2.5} dot={{ r: 4, fill: '#007aff' }} />
              <Line type="monotone" dataKey="outgoing" name="Исходящие" stroke="#34c759" strokeWidth={2.5} dot={{ r: 4, fill: '#34c759' }} />
              <Line type="monotone" dataKey="missed" name="Пропущенные" stroke="#ff3b30" strokeWidth={2.5} dot={{ r: 4, fill: '#ff3b30' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="apple-card p-5">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Распределение звонков</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={callsByType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                {callsByType.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="apple-card p-5">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Источники контактов</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={contactsBySource} layout="vertical" barSize={12}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11, fill: '#636366' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 12 }} />
              <Bar dataKey="value" name="Контактов" fill="#007aff" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="apple-card p-5">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Активности по типу</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={activitiesByType} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8e8e93' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 12 }} />
              <Bar dataKey="value" name="Кол-во" radius={[4, 4, 0, 0]}>
                {activitiesByType.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="apple-card p-5">
        <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Сообщения по каналам</h2>
        <div className="grid grid-cols-3 gap-4">
          {messagesByChannel.map(({ name, value, color }) => (
            <div key={name} className="text-center p-4 rounded-[14px]" style={{ background: `${color}10` }}>
              <p className="text-[28px] font-bold" style={{ color }}>{value}</p>
              <p className="text-[13px] text-[#636366] mt-1">{name}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="apple-card p-5">
        <h2 className="text-[15px] font-semibold text-[#1c1c1e] mb-4">Показатели менеджеров</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/[0.06]">
                {['Менеджер', 'Звонков', 'Ср. оценка', 'Конверсия', 'Позитивных'].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04]">
              {MOCK_MANAGER_STATS.map((m) => {
                const color = getScoreColor(m.avgScore);
                return (
                  <tr key={m.userId}>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                          style={{ background: `linear-gradient(135deg, ${color}, ${color}aa)` }}>
                          {getInitials(m.name)}
                        </div>
                        <span className="text-[13px] font-medium text-[#1c1c1e]">{m.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[13px] text-[#636366]">{m.totalCalls}</td>
                    <td className="px-3 py-3">
                      <span className="text-[13px] font-bold" style={{ color }}>{m.avgScore}%</span>
                    </td>
                    <td className="px-3 py-3 text-[13px] text-[#636366]">{m.conversionRate}%</td>
                    <td className="px-3 py-3 text-[13px] text-[#636366]">{m.positiveCalls}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
