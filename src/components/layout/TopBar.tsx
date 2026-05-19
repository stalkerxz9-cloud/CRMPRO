import { useState } from 'react';
import { Bell, Search, X, Check } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatTimeAgo } from '../../utils/formatters';
import { cn } from '../../utils/cn';

export function TopBar() {
  const {
    notifications, unreadCount, markNotificationRead, clearNotifications,
    searchQuery, setSearchQuery,
  } = useStore();
  const [showNotifs, setShowNotifs] = useState(false);

  return (
    <header className="h-[60px] flex items-center justify-between px-6 glass border-b border-black/[0.06] sticky top-0 z-30">
      <div className="flex items-center gap-3" />

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8e8e93] pointer-events-none" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск..."
            className="h-8 pl-8 pr-3 text-[13px] bg-black/[0.06] border border-transparent rounded-[10px] focus:outline-none focus:bg-white focus:border-[#007aff] focus:ring-2 focus:ring-[#007aff]/20 transition-all duration-200 w-48 placeholder:text-[#8e8e93]"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8e8e93] hover:text-[#1c1c1e] transition-colors">
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className={cn(
              'h-8 w-8 rounded-full flex items-center justify-center relative transition-all duration-200',
              'hover:bg-black/[0.06] hover:scale-110 active:scale-95',
              showNotifs && 'bg-black/[0.08]'
            )}
          >
            <Bell className="h-4 w-4 text-[#1c1c1e]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-[#ff3b30] text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-scale-in">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotifs(false)} />
              <div className="absolute right-0 top-10 w-80 bg-white rounded-[16px] shadow-2xl border border-black/[0.06] animate-slide-up z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-black/[0.06]">
                  <span className="text-[13px] font-semibold text-[#1c1c1e]">Уведомления</span>
                  {notifications.length > 0 && (
                    <button onClick={() => { clearNotifications(); setShowNotifs(false); }} className="text-[12px] text-[#007aff] hover:text-[#0056cc] font-medium transition-colors">
                      Очистить
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-[#8e8e93] text-[13px]">Нет уведомлений</div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          'flex items-start gap-3 px-4 py-3 border-b border-black/[0.04] hover:bg-black/[0.02] cursor-pointer transition-colors',
                          !n.read && 'bg-[#007aff]/[0.03]'
                        )}
                        onClick={() => markNotificationRead(n.id)}
                      >
                        <div className={cn(
                          'h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
                          n.type === 'incoming_call' ? 'bg-[#34c759]/20 text-[#34c759]' :
                          n.type === 'call_ended'    ? 'bg-[#007aff]/20 text-[#007aff]' :
                          n.type === 'error'         ? 'bg-[#ff3b30]/20 text-[#ff3b30]' :
                          n.type === 'success'       ? 'bg-[#34c759]/20 text-[#34c759]' :
                                                       'bg-black/10 text-[#636366]'
                        )}>
                          <Bell className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-[13px] font-semibold text-[#1c1c1e] truncate">{n.title}</p>
                            {!n.read && <div className="h-1.5 w-1.5 rounded-full bg-[#007aff] flex-shrink-0" />}
                          </div>
                          <p className="text-[12px] text-[#636366] mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[11px] text-[#8e8e93] mt-1">{formatTimeAgo(n.timestamp)}</p>
                        </div>
                        {!n.read && (
                          <button className="text-[#007aff] hover:text-[#0056cc] mt-0.5 flex-shrink-0 transition-colors">
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
