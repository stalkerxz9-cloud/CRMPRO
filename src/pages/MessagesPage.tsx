import { useState } from 'react';
import { Search, MessageSquare, Send, Mail, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getInitials, getScoreColor, formatTimeAgo } from '../utils/formatters';
import { ChatPanel } from '../components/ChatPanel';
import type { Contact, MessageChannel } from '../types';

const CHANNEL_CONFIG = {
  telegram: { label: 'Telegram', color: '#32ade6', icon: Send },
  email:    { label: 'Email',    color: '#ff9500', icon: Mail },
  whatsapp: { label: 'WhatsApp', color: '#34c759', icon: MessageSquare },
};

export function MessagesPage() {
  const { contacts, messages, analyzeContactCommunication } = useStore();
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [channelFilter, setChannelFilter] = useState<'all' | MessageChannel>('all');
  const [search, setSearch] = useState('');
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  const contactsWithMessages = contacts.filter((c) => {
    const msgs = messages.filter(m => m.contactId === c.id);
    if (msgs.length === 0) return false;
    if (channelFilter !== 'all' && !msgs.some(m => m.channel === channelFilter)) return false;
    if (search) {
      const q = search.toLowerCase();
      return c.firstName.toLowerCase().includes(q) ||
             c.lastName.toLowerCase().includes(q) ||
             c.company?.toLowerCase().includes(q) ||
             msgs.some(m => m.text.toLowerCase().includes(q));
    }
    return true;
  }).sort((a, b) => {
    const aLast = messages.filter(m => m.contactId === a.id).sort((x, y) => new Date(y.timestamp).getTime() - new Date(x.timestamp).getTime())[0]?.timestamp ?? '';
    const bLast = messages.filter(m => m.contactId === b.id).sort((x, y) => new Date(y.timestamp).getTime() - new Date(x.timestamp).getTime())[0]?.timestamp ?? '';
    return new Date(bLast).getTime() - new Date(aLast).getTime();
  });

  const totalUnread = messages.filter(m => !m.read && m.direction === 'inbound').length;

  const handleAnalyze = async (contactId: string) => {
    setAnalyzingId(contactId);
    await new Promise(r => setTimeout(r, 1500));
    analyzeContactCommunication(contactId);
    setAnalyzingId(null);
  };

  return (
    <div className="flex h-full">
      {/* Left panel */}
      <div className="w-72 flex-shrink-0 border-r border-black/[0.06] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-black/[0.06] space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[16px] font-bold text-[#1c1c1e]">Сообщения</h2>
            {totalUnread > 0 && (
              <span className="apple-badge badge-blue text-[10px]">{totalUnread} новых</span>
            )}
          </div>

          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8e8e93]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск..."
              className="apple-input pl-8 text-[13px] h-8"
            />
          </div>

          <div className="flex gap-1">
            {(['all', 'telegram', 'email', 'whatsapp'] as const).map((ch) => {
              const conf = ch !== 'all' ? CHANNEL_CONFIG[ch] : null;
              return (
                <button
                  key={ch}
                  onClick={() => setChannelFilter(ch)}
                  className={cn(
                    'flex-1 py-1 rounded-[8px] text-[11px] font-medium transition-all',
                    channelFilter === ch
                      ? 'text-white'
                      : 'bg-black/[0.04] text-[#636366] hover:bg-black/[0.08]'
                  )}
                  style={channelFilter === ch ? { background: conf?.color ?? '#007aff' } : {}}
                >
                  {ch === 'all' ? 'Все' : conf?.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contact list */}
        <div className="flex-1 overflow-y-auto">
          {contactsWithMessages.length === 0 ? (
            <div className="p-6 text-center text-[#8e8e93]">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-[13px]">Нет переписки</p>
            </div>
          ) : (
            contactsWithMessages.map((contact) => {
              const contactMsgs = messages.filter(m => m.contactId === contact.id);
              const lastMsg = [...contactMsgs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
              const unreadCount = contactMsgs.filter(m => !m.read && m.direction === 'inbound').length;
              const channels = [...new Set(contactMsgs.map(m => m.channel))];
              const scoreColor = getScoreColor(contact.score);
              const hasAnalysis = !!contact.communicationAnalysis;

              return (
                <div
                  key={contact.id}
                  onClick={() => setSelectedContact(contact)}
                  className={cn(
                    'flex items-start gap-3 p-3 border-b border-black/[0.04] cursor-pointer hover:bg-black/[0.02] transition-colors',
                    selectedContact?.id === contact.id && 'bg-[#007aff]/[0.06]'
                  )}
                >
                  <div
                    className="h-9 w-9 rounded-full flex items-center justify-center text-white text-[12px] font-bold flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${scoreColor}, ${scoreColor}99)` }}
                  >
                    {getInitials(`${contact.firstName} ${contact.lastName}`)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-semibold text-[#1c1c1e] truncate">
                        {contact.firstName} {contact.lastName}
                      </p>
                      {lastMsg && <span className="text-[10px] text-[#8e8e93] flex-shrink-0 ml-1">{formatTimeAgo(lastMsg.timestamp)}</span>}
                    </div>
                    {lastMsg && (
                      <p className="text-[12px] text-[#636366] truncate mt-0.5">{lastMsg.text}</p>
                    )}
                    <div className="flex items-center gap-1.5 mt-1">
                      {channels.map(ch => {
                        const conf = CHANNEL_CONFIG[ch];
                        const ChIcon = conf.icon;
                        return (
                          <div key={ch} className="h-4 w-4 rounded-full flex items-center justify-center" style={{ background: `${conf.color}20` }}>
                            <ChIcon className="h-2.5 w-2.5" style={{ color: conf.color }} />
                          </div>
                        );
                      })}
                      {hasAnalysis && <Sparkles className="h-3 w-3 text-[#5856d6]" />}
                      {unreadCount > 0 && (
                        <span className="ml-auto bg-[#007aff] text-white text-[10px] rounded-full px-1.5 py-0.5 font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedContact ? (
          <>
            {/* Chat header */}
            <div className="p-4 border-b border-black/[0.06] flex items-center gap-3">
              <div
                className="h-9 w-9 rounded-full flex items-center justify-center text-white text-[12px] font-bold flex-shrink-0"
                style={{ background: `linear-gradient(135deg, ${getScoreColor(selectedContact.score)}, ${getScoreColor(selectedContact.score)}99)` }}
              >
                {getInitials(`${selectedContact.firstName} ${selectedContact.lastName}`)}
              </div>
              <div className="flex-1">
                <p className="text-[14px] font-semibold text-[#1c1c1e]">
                  {selectedContact.firstName} {selectedContact.lastName}
                </p>
                <p className="text-[12px] text-[#636366]">
                  {[selectedContact.position, selectedContact.company].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {selectedContact.communicationAnalysis && (
                  <span className="apple-badge badge-purple text-[10px]">
                    Анализ: {selectedContact.communicationAnalysis.score}/100
                  </span>
                )}
                <button
                  onClick={() => handleAnalyze(selectedContact.id)}
                  disabled={analyzingId === selectedContact.id}
                  className="apple-btn apple-btn-sm"
                  style={{ background: 'linear-gradient(135deg, #5856d6, #007aff)', color: '#fff' }}
                >
                  {analyzingId === selectedContact.id ? (
                    <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Sparkles className="h-3 w-3" />
                  )}
                  ИИ-анализ
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <ChatPanel contactId={selectedContact.id} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center p-8">
            <div>
              <MessageSquare className="h-12 w-12 text-[#8e8e93] mx-auto mb-3 opacity-30" />
              <p className="text-[16px] font-semibold text-[#636366]">Выберите контакт</p>
              <p className="text-[13px] text-[#8e8e93] mt-1">Откройте переписку слева для просмотра</p>
              <div className="mt-6 space-y-2">
                {[
                  { ch: 'telegram', label: 'Telegram — прямые сообщения', color: '#32ade6', Icon: Send },
                  { ch: 'email',    label: 'Email — входящая и исходящая почта', color: '#ff9500', Icon: Mail },
                  { ch: 'whatsapp', label: 'WhatsApp — Business API переписка', color: '#34c759', Icon: MessageSquare },
                ].map(({ label, color, Icon }) => (
                  <div key={label} className="flex items-center gap-2 text-[13px] text-[#636366] justify-center">
                    <Icon className="h-4 w-4" style={{ color }} />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
