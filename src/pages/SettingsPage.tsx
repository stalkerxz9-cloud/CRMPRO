import { useState } from 'react';
import { User, Bell, Shield, Plug, Palette, Check } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getInitials, getRoleLabel } from '../utils/formatters';

const SECTIONS = [
  { id: 'profile',       label: 'Профиль',      icon: User },
  { id: 'notifications', label: 'Уведомления',  icon: Bell },
  { id: 'security',      label: 'Безопасность', icon: Shield },
  { id: 'integrations',  label: 'Интеграции',   icon: Plug },
  { id: 'appearance',    label: 'Внешний вид',  icon: Palette },
];

export function SettingsPage() {
  const { currentUser } = useStore();
  const [activeSection, setActiveSection] = useState('profile');
  const [form, setForm] = useState({
    fullName: currentUser?.fullName ?? '',
    phone: currentUser?.phone ?? '',
  });
  const [notifSettings, setNotifSettings] = useState({
    incomingCalls: true,
    callAnalysis: true,
    taskReminders: true,
    emailDigest: false,
    telegramMessages: true,
    emailMessages: true,
    whatsappMessages: false,
  });

  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-[22px] font-bold text-[#1c1c1e] tracking-tight">Настройки</h1>
        <p className="text-[13px] text-[#8e8e93] mt-0.5">Управление аккаунтом и настройками системы</p>
      </div>

      <div className="flex gap-5">
        {/* Sidebar */}
        <div className="w-52 flex-shrink-0">
          <div className="apple-card p-2 space-y-0.5">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[13px] font-medium transition-all text-left ${
                  activeSection === id
                    ? 'bg-[#007aff] text-white'
                    : 'text-[#636366] hover:bg-black/[0.04] hover:text-[#1c1c1e]'
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {activeSection === 'profile' && (
            <div className="apple-card p-6 space-y-5">
              <h2 className="text-[16px] font-bold text-[#1c1c1e]">Профиль пользователя</h2>
              <div className="flex items-center gap-4">
                <div
                  className="h-16 w-16 rounded-full flex items-center justify-center text-white text-[20px] font-bold"
                  style={{ background: 'linear-gradient(135deg, #5856d6, #007aff)' }}
                >
                  {currentUser?.fullName ? getInitials(currentUser.fullName) : 'U'}
                </div>
                <div>
                  <p className="text-[16px] font-semibold text-[#1c1c1e]">{currentUser?.fullName}</p>
                  <p className="text-[13px] text-[#636366]">{currentUser?.email}</p>
                  <span className="apple-badge badge-blue text-[11px] mt-1">
                    {getRoleLabel(currentUser?.role ?? '')}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">ФИО</label>
                  <input className="apple-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">Телефон</label>
                  <input className="apple-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">Email</label>
                  <input className="apple-input" value={currentUser?.email ?? ''} readOnly disabled />
                </div>
              </div>

              <button className="apple-btn apple-btn-primary apple-btn-md">
                <Check className="h-4 w-4" />
                Сохранить
              </button>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="apple-card p-6 space-y-4">
              <h2 className="text-[16px] font-bold text-[#1c1c1e]">Уведомления</h2>
              {[
                { key: 'incomingCalls',    label: 'Входящие звонки',         sub: 'Показывать уведомление о входящем звонке' },
                { key: 'callAnalysis',     label: 'Анализ звонков готов',    sub: 'Уведомлять когда ИИ завершит анализ' },
                { key: 'taskReminders',    label: 'Напоминания о задачах',   sub: 'Напоминать о задачах с дедлайном' },
                { key: 'telegramMessages', label: 'Сообщения Telegram',      sub: 'Уведомления о новых сообщениях из Telegram' },
                { key: 'emailMessages',    label: 'Входящие Email',          sub: 'Уведомления о новых письмах' },
                { key: 'whatsappMessages', label: 'Сообщения WhatsApp',     sub: 'Уведомления о новых WhatsApp сообщениях' },
                { key: 'emailDigest',      label: 'Email-дайджест',          sub: 'Отправлять ежедневный отчёт на email' },
              ].map(({ key, label, sub }) => (
                <div key={key} className="flex items-center justify-between py-2 border-b border-black/[0.04] last:border-0">
                  <div>
                    <p className="text-[14px] font-medium text-[#1c1c1e]">{label}</p>
                    <p className="text-[12px] text-[#8e8e93]">{sub}</p>
                  </div>
                  <button
                    onClick={() => setNotifSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                    className={`h-6 w-11 rounded-full transition-all duration-200 flex-shrink-0 relative ${
                      notifSettings[key as keyof typeof notifSettings] ? 'bg-[#34c759]' : 'bg-[#e5e5ea]'
                    }`}
                  >
                    <span
                      className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200"
                      style={{ left: notifSettings[key as keyof typeof notifSettings] ? '22px' : '2px' }}
                    />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeSection === 'security' && (
            <div className="apple-card p-6 space-y-4">
              <h2 className="text-[16px] font-bold text-[#1c1c1e]">Безопасность</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">Текущий пароль</label>
                  <input type="password" className="apple-input" placeholder="••••••••" />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">Новый пароль</label>
                  <input type="password" className="apple-input" placeholder="••••••••" />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#636366] uppercase tracking-wider mb-1.5">Подтверждение</label>
                  <input type="password" className="apple-input" placeholder="••••••••" />
                </div>
                <button className="apple-btn apple-btn-primary apple-btn-md">
                  <Check className="h-4 w-4" />
                  Изменить пароль
                </button>
              </div>
            </div>
          )}

          {activeSection === 'integrations' && (
            <div className="apple-card p-6 space-y-4">
              <h2 className="text-[16px] font-bold text-[#1c1c1e]">Интеграции</h2>
              {[
                { name: 'MCN Telecom', desc: 'IP-телефония и запись звонков', connected: true, color: '#007aff' },
                { name: 'Telegram Bot', desc: 'Входящие сообщения и уведомления', connected: true, color: '#32ade6' },
                { name: 'Email (SMTP)', desc: 'Исходящая почта', connected: false, color: '#ff9500' },
                { name: 'WhatsApp Business', desc: 'WhatsApp API переписка', connected: false, color: '#34c759' },
                { name: '1С Предприятие', desc: 'Синхронизация данных', connected: false, color: '#ff3b30' },
              ].map(({ name, desc, connected, color }) => (
                <div key={name} className="flex items-center justify-between py-3 border-b border-black/[0.04] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-[10px] flex items-center justify-center" style={{ background: `${color}15` }}>
                      <div className="h-3 w-3 rounded-full" style={{ background: color }} />
                    </div>
                    <div>
                      <p className="text-[14px] font-medium text-[#1c1c1e]">{name}</p>
                      <p className="text-[12px] text-[#8e8e93]">{desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`apple-badge text-[11px] ${connected ? 'badge-green' : 'badge-gray'}`}>
                      {connected ? 'Подключено' : 'Не подключено'}
                    </span>
                    <button className="apple-btn apple-btn-ghost apple-btn-sm text-[12px]">
                      {connected ? 'Настроить' : 'Подключить'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeSection === 'appearance' && (
            <div className="apple-card p-6 space-y-4">
              <h2 className="text-[16px] font-bold text-[#1c1c1e]">Внешний вид</h2>
              <div>
                <p className="text-[13px] font-medium text-[#1c1c1e] mb-3">Тема оформления</p>
                <div className="grid grid-cols-3 gap-3">
                  {['Светлая', 'Тёмная', 'Авто'].map((theme) => (
                    <button
                      key={theme}
                      className={`p-4 rounded-[12px] border-2 text-[13px] font-medium transition-all ${
                        theme === 'Светлая' ? 'border-[#007aff] text-[#007aff] bg-[#007aff]/[0.04]' : 'border-black/[0.08] text-[#636366] hover:border-black/20'
                      }`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
