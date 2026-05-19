import { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, ChevronDown, Mail, MessageSquare } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { formatTimeAgo } from '../utils/formatters';
import type { MessageChannel, ChatMessage } from '../types';

const CHANNEL_CONFIG = {
  telegram: {
    label: 'Telegram',
    color: '#32ade6',
    bg: 'rgba(50,173,230,0.1)',
    icon: Send,
    placeholder: 'Написать в Telegram...',
  },
  email: {
    label: 'Email',
    color: '#ff9500',
    bg: 'rgba(255,149,0,0.1)',
    icon: Mail,
    placeholder: 'Написать Email...',
  },
  whatsapp: {
    label: 'WhatsApp',
    color: '#34c759',
    bg: 'rgba(52,199,89,0.1)',
    icon: MessageSquare,
    placeholder: 'Написать в WhatsApp...',
  },
};

const SENTIMENT_CONFIG = {
  positive: { label: 'Позитивное', color: '#34c759', bg: 'rgba(52,199,89,0.1)', emoji: '😊' },
  neutral:  { label: 'Нейтральное', color: '#ff9500', bg: 'rgba(255,149,0,0.1)', emoji: '😐' },
  negative: { label: 'Негативное', color: '#ff3b30', bg: 'rgba(255,59,48,0.1)', emoji: '😟' },
};

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isOut = msg.direction === 'outbound';
  const channelConf = CHANNEL_CONFIG[msg.channel];
  const ChannelIcon = channelConf.icon;

  return (
    <div className={cn('flex gap-2 mb-3', isOut ? 'flex-row-reverse' : 'flex-row')}>
      {!isOut && (
        <div
          className="h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
          style={{ background: channelConf.bg }}
        >
          <ChannelIcon className="h-3.5 w-3.5" style={{ color: channelConf.color }} />
        </div>
      )}
      <div className={cn('max-w-[75%]', isOut ? 'items-end' : 'items-start')} style={{ display: 'flex', flexDirection: 'column' }}>
        {msg.subject && (
          <p className="text-[11px] font-semibold text-[#8e8e93] mb-1 px-1">📧 {msg.subject}</p>
        )}
        <div className={cn(
          'px-3 py-2 rounded-[14px] text-[13px] leading-relaxed',
          isOut
            ? 'bg-[#007aff] text-white rounded-tr-[4px]'
            : 'bg-white border border-black/[0.06] text-[#1c1c1e] rounded-tl-[4px]'
        )}>
          {msg.text}
        </div>
        <div className={cn('flex items-center gap-1.5 mt-1 px-1', isOut ? 'flex-row-reverse' : 'flex-row')}>
          <span className="text-[10px] text-[#8e8e93]">{formatTimeAgo(msg.timestamp)}</span>
          {msg.aiSentiment && !isOut && (
            <span className="text-[10px]" title={`ИИ: ${SENTIMENT_CONFIG[msg.aiSentiment]?.label}`}>
              {SENTIMENT_CONFIG[msg.aiSentiment]?.emoji}
            </span>
          )}
          {!isOut && !msg.read && (
            <span className="h-1.5 w-1.5 rounded-full bg-[#007aff]" />
          )}
        </div>
        {msg.aiTags && msg.aiTags.length > 0 && !isOut && (
          <div className="flex gap-1 flex-wrap mt-0.5 px-1">
            {msg.aiTags.map((tag) => (
              <span key={tag} className="text-[10px] bg-[#007aff]/10 text-[#007aff] rounded-full px-1.5 py-0.5 font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface ChatPanelProps {
  contactId: string;
}

export function ChatPanel({ contactId }: ChatPanelProps) {
  const {
    messages,
    addMessage,
    markMessageRead,
    analyzeContactCommunication,
    contacts,
  } = useStore();

  const contact = contacts.find(c => c.id === contactId);
  const contactMessages = messages
    .filter(m => m.contactId === contactId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const [activeChannel, setActiveChannel] = useState<MessageChannel>('telegram');
  const [text, setText] = useState('');
  const [subject, setSubject] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(!!contact?.communicationAnalysis);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [contactMessages.length]);

  useEffect(() => {
    contactMessages
      .filter(m => !m.read && m.direction === 'inbound')
      .forEach(m => markMessageRead(m.id));
  }, [contactId]);

  const handleSend = () => {
    if (!text.trim()) return;
    addMessage({
      contactId,
      channel: activeChannel,
      direction: 'outbound',
      text: text.trim(),
      subject: activeChannel === 'email' ? subject.trim() || 'Без темы' : undefined,
      timestamp: new Date().toISOString(),
      read: true,
    });
    setText('');
    setSubject('');
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    await new Promise(r => setTimeout(r, 1500));
    analyzeContactCommunication(contactId);
    setAnalyzing(false);
    setShowAnalysis(true);
  };

  const analysis = contacts.find(c => c.id === contactId)?.communicationAnalysis;
  const channelMessages = (ch: MessageChannel) => contactMessages.filter(m => m.channel === ch);
  const hasMessages = contactMessages.length > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Channel tabs */}
      <div className="flex gap-1 p-3 border-b border-black/[0.06] flex-shrink-0">
        {(Object.entries(CHANNEL_CONFIG) as [MessageChannel, typeof CHANNEL_CONFIG.telegram][]).map(([ch, conf]) => {
          const ChannelIcon = conf.icon;
          const count = channelMessages(ch).filter(m => !m.read && m.direction === 'inbound').length;
          return (
            <button
              key={ch}
              onClick={() => setActiveChannel(ch)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[12px] font-medium transition-all',
                activeChannel === ch ? 'text-white' : 'text-[#636366] hover:bg-black/[0.04]'
              )}
              style={activeChannel === ch ? { background: conf.color } : {}}
            >
              <ChannelIcon className="h-3.5 w-3.5" />
              {conf.label}
              {count > 0 && (
                <span className="bg-white/30 rounded-full px-1 text-[10px] font-bold">{count}</span>
              )}
            </button>
          );
        })}

        <button
          onClick={handleAnalyze}
          disabled={analyzing || !hasMessages}
          className={cn(
            'ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-[12px] font-medium transition-all',
            hasMessages
              ? 'bg-gradient-to-r from-[#5856d6] to-[#007aff] text-white hover:opacity-90'
              : 'bg-black/[0.05] text-[#8e8e93] cursor-not-allowed'
          )}
        >
          {analyzing ? (
            <div className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Bot className="h-3.5 w-3.5" />
          )}
          {analyzing ? 'Анализ...' : 'ИИ-анализ'}
        </button>
      </div>

      {/* AI Analysis panel */}
      {analysis && (
        <div className="mx-3 mt-3 rounded-[14px] border border-[#5856d6]/20 overflow-hidden flex-shrink-0">
          <button
            onClick={() => setShowAnalysis(!showAnalysis)}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#5856d6]/10 to-[#007aff]/10 hover:from-[#5856d6]/15 hover:to-[#007aff]/15 transition-all"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#5856d6]" />
              <span className="text-[13px] font-semibold text-[#5856d6]">ИИ-анализ переписки</span>
              <span className="apple-badge badge-purple text-[10px]">{analysis.score}/100</span>
            </div>
            <ChevronDown className={cn('h-4 w-4 text-[#5856d6] transition-transform', showAnalysis && 'rotate-180')} />
          </button>
          {showAnalysis && (
            <div className="p-4 space-y-3 bg-white">
              <p className="text-[12px] text-[#636366]">{analysis.summary}</p>
              {analysis.keyTopics.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-[#8e8e93] mb-1.5">Ключевые темы</p>
                  <div className="flex flex-wrap gap-1">
                    {analysis.keyTopics.map(t => (
                      <span key={t} className="apple-badge badge-blue text-[10px]">{t}</span>
                    ))}
                  </div>
                </div>
              )}
              {analysis.suggestedActions.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-[#8e8e93] mb-1.5">Рекомендации</p>
                  <ul className="space-y-1">
                    {analysis.suggestedActions.map(a => (
                      <li key={a} className="text-[12px] text-[#1c1c1e] flex items-start gap-1.5">
                        <span className="text-[#34c759] flex-shrink-0 mt-0.5">→</span>
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {contactMessages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center">
            <div>
              <MessageSquare className="h-10 w-10 text-[#8e8e93] mx-auto mb-2 opacity-30" />
              <p className="text-[13px] text-[#8e8e93]">Нет сообщений</p>
              <p className="text-[12px] text-[#8e8e93]/60 mt-1">Напишите первым</p>
            </div>
          </div>
        ) : (
          <>
            {contactMessages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-black/[0.06] flex-shrink-0 space-y-2">
        {activeChannel === 'email' && (
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Тема письма..."
            className="apple-input text-[13px] h-8"
          />
        )}
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder={CHANNEL_CONFIG[activeChannel].placeholder}
            className="apple-input text-[13px] h-9 flex-1"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim()}
            className="apple-btn apple-btn-primary apple-btn-sm px-3"
            style={text.trim() ? { background: CHANNEL_CONFIG[activeChannel].color } : {}}
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
