import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Phone, BarChart3, Settings,
  ChevronLeft, ChevronRight, LogOut, Activity, PhoneCall,
  MessageSquare,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../utils/cn';
import { getInitials, getRoleLabel } from '../../utils/formatters';

const navItems = [
  { to: '/dashboard',  label: 'Дашборд',    icon: LayoutDashboard },
  { to: '/contacts',   label: 'Контакты',   icon: Users },
  { to: '/calls',      label: 'Звонки',     icon: Phone },
  { to: '/messages',   label: 'Сообщения',  icon: MessageSquare },
  { to: '/activities', label: 'Активности', icon: Activity },
  { to: '/analytics',  label: 'Аналитика',  icon: BarChart3 },
  { to: '/settings',   label: 'Настройки',  icon: Settings },
];

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, currentUser, logout, unreadCount, simulateIncomingCall, simulateIncomingMessage, messages } = useStore();
  const unreadMsgs = messages.filter(m => !m.read && m.direction === 'inbound').length;

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen glass-sidebar flex flex-col transition-all duration-300 ease-out z-40',
        sidebarCollapsed ? 'w-[72px]' : 'w-[240px]'
      )}
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center h-[60px] px-4 flex-shrink-0 border-b border-white/[0.07]',
        sidebarCollapsed ? 'justify-center' : 'justify-between'
      )}>
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-[10px] flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #007aff, #5856d6)' }}>
            <span className="text-white font-bold text-[11px] tracking-tight">CR</span>
          </div>
          {!sidebarCollapsed && (
            <span className="text-white font-semibold text-[15px] tracking-tight truncate">CRM Pro</span>
          )}
        </div>
        {!sidebarCollapsed && (
          <button
            onClick={toggleSidebar}
            className="text-white/30 hover:text-white/80 hover:bg-white/10 rounded-lg p-1.5 transition-all duration-150 hover:scale-110 active:scale-95 flex-shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto px-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[13px] font-medium transition-all duration-150 cursor-pointer no-underline relative',
                'text-white/50 hover:bg-white/10 hover:text-white hover:translate-x-0.5',
                isActive && 'bg-white/[0.12] text-white',
                sidebarCollapsed && 'justify-center px-2'
              )
            }
            title={sidebarCollapsed ? label : undefined}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>{label}</span>}
            {!sidebarCollapsed && to === '/calls' && unreadCount > 0 && (
              <span className="ml-auto bg-[#ff3b30] text-white text-[10px] rounded-full px-1.5 py-0.5 min-w-5 text-center font-semibold">
                {unreadCount}
              </span>
            )}
            {!sidebarCollapsed && to === '/messages' && unreadMsgs > 0 && (
              <span className="ml-auto bg-[#007aff] text-white text-[10px] rounded-full px-1.5 py-0.5 min-w-5 text-center font-semibold">
                {unreadMsgs}
              </span>
            )}
            {sidebarCollapsed && to === '/messages' && unreadMsgs > 0 && (
              <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-[#007aff]" />
            )}
          </NavLink>
        ))}
      </nav>

      {/* Demo controls */}
      {!sidebarCollapsed && (
        <div className="px-2 py-3 border-t border-white/[0.07] space-y-1">
          <p className="text-[10px] text-white/25 px-3 uppercase tracking-widest font-semibold mb-2">Демо</p>
          <button
            onClick={simulateIncomingCall}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-[10px] text-[12px] font-medium text-white/50 hover:bg-white/10 hover:text-white transition-all duration-150 hover:translate-x-1"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>Входящий звонок</span>
          </button>
          <button
            onClick={() => simulateIncomingMessage()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-[10px] text-[12px] font-medium text-white/50 hover:bg-white/10 hover:text-white transition-all duration-150 hover:translate-x-1"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Входящее сообщение</span>
          </button>
        </div>
      )}

      {sidebarCollapsed && (
        <div className="px-2 py-3 border-t border-white/[0.07]">
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center p-2 rounded-[10px] text-white/30 hover:text-white hover:bg-white/10 transition-all"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* User Profile */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-3.5 border-t border-white/[0.07] flex-shrink-0',
        sidebarCollapsed && 'justify-center px-2'
      )}>
        <div
          className="apple-avatar h-7 w-7 text-[11px] flex-shrink-0 text-white"
          style={{ background: 'linear-gradient(135deg, #5856d6, #007aff)' }}
        >
          {currentUser ? getInitials(currentUser.fullName) : 'U'}
        </div>
        {!sidebarCollapsed && (
          <>
            <div className="flex-1 min-w-0">
              <p className="text-white text-[12px] font-medium truncate leading-tight">{currentUser?.fullName}</p>
              <p className="text-white/40 text-[11px] truncate">{getRoleLabel(currentUser?.role ?? '')}</p>
            </div>
            <button
              onClick={logout}
              className="text-white/30 hover:text-[#ff453a] p-1.5 rounded-lg transition-all duration-150 hover:scale-110 active:scale-95"
              title="Выйти"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
