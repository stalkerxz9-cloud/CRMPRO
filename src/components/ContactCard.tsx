import { useState } from 'react';
import {
  Phone, Mail, Globe, X, Plus, Edit2, Check, MessageSquare, Send,
  Building2, Briefcase, Tag, Star, Calendar, FileText,
  ChevronDown, ChevronUp,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getInitials, formatDate, getScoreColor } from '../utils/formatters';
import { Timeline } from './Timeline';
import { ChatPanel } from './ChatPanel';
import type { Contact } from '../types';

interface FieldRowProps {
  icon?: React.ReactNode;
  label: string;
  value?: string;
  editable?: boolean;
  onChange?: (v: string) => void;
  link?: string;
  mono?: boolean;
}

function FieldRow({ icon, label, value, editable, onChange, link, mono }: FieldRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? '');

  if (!value && !editable) return null;

  const handleSave = () => {
    onChange?.(draft);
    setEditing(false);
  };

  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-black/[0.04] last:border-0">
      {icon && (
        <div className="h-7 w-7 rounded-full bg-black/[0.04] flex items-center justify-center flex-shrink-0 mt-0.5">
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-0.5">{label}</p>
        {editing ? (
          <div className="flex gap-1.5">
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="apple-input text-[13px] h-7 py-0 flex-1"
            />
            <button onClick={handleSave} className="apple-btn apple-btn-success apple-btn-sm px-2">
              <Check className="h-3 w-3" />
            </button>
            <button onClick={() => { setEditing(false); setDraft(value ?? ''); }} className="apple-btn apple-btn-ghost apple-btn-sm px-2">
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 group">
            {link ? (
              <a href={link} target="_blank" rel="noreferrer" className="text-[13px] text-[#007aff] truncate hover:underline">
                {value || '—'}
              </a>
            ) : (
              <span className={cn('text-[13px] text-[#1c1c1e] break-words', mono && 'font-mono')}>{value || '—'}</span>
            )}
            {editable && (
              <button
                onClick={() => { setDraft(value ?? ''); setEditing(true); }}
                className="opacity-0 group-hover:opacity-100 text-[#8e8e93] hover:text-[#007aff] transition-all flex-shrink-0"
              >
                <Edit2 className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface ContactCardProps {
  contact: Contact;
  onClose: () => void;
}

type Tab = 'info' | 'timeline' | 'chats';

export function ContactCard({ contact, onClose }: ContactCardProps) {
  const { updateContact } = useStore();
  const [activeTab, setActiveTab] = useState<Tab>('info');
  const [addingField, setAddingField] = useState(false);
  const [newFieldKey, setNewFieldKey] = useState('');
  const [newFieldVal, setNewFieldVal] = useState('');
  const [showAllCustom, setShowAllCustom] = useState(false);

  const initials = getInitials(`${contact.firstName} ${contact.lastName}`);
  const scoreColor = getScoreColor(contact.score);
  const customFields = contact.customFields ?? {};
  const customFieldEntries = Object.entries(customFields).filter(([, v]) => v && v.trim());
  const hasCustomFields = customFieldEntries.length > 0;
  const visibleCustomFields = showAllCustom ? customFieldEntries : customFieldEntries.slice(0, 6);

  const updateField = (field: keyof Contact, value: string) => {
    updateContact(contact.id, { [field]: value });
  };

  const addCustomField = () => {
    if (!newFieldKey.trim()) return;
    updateContact(contact.id, {
      customFields: { ...customFields, [newFieldKey.trim()]: newFieldVal.trim() },
    });
    setNewFieldKey('');
    setNewFieldVal('');
    setAddingField(false);
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'info', label: 'Инфо' },
    { id: 'timeline', label: 'История' },
    { id: 'chats', label: '💬 Чаты' },
  ];

  return (
    <div className="flex flex-col h-full max-h-[90vh] animate-slide-in-right">
      {/* Header */}
      <div className="p-5 border-b border-black/[0.06] flex-shrink-0">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div
            className="apple-avatar h-14 w-14 text-[18px] text-white flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${scoreColor}, ${scoreColor}99)` }}
          >
            {initials}
          </div>

          {/* Name + meta */}
          <div className="flex-1 min-w-0">
            <h2 className="text-[18px] font-bold text-[#1c1c1e] tracking-tight leading-tight">
              {contact.firstName} {contact.lastName}
            </h2>
            {(contact.position || contact.company) && (
              <p className="text-[13px] text-[#636366] mt-0.5">
                {[contact.position, contact.company].filter(Boolean).join(' · ')}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {contact.tags.map((tag) => (
                <span key={tag} className="apple-badge badge-blue text-[10px]">{tag}</span>
              ))}
            </div>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center flex-shrink-0">
            <div
              className="h-11 w-11 rounded-full flex items-center justify-center text-white font-bold text-[15px]"
              style={{ background: `linear-gradient(135deg, ${scoreColor}, ${scoreColor}99)` }}
            >
              {contact.score}
            </div>
            <p className="text-[10px] text-[#8e8e93] mt-1">Рейтинг</p>
          </div>
        </div>

        {/* Quick actions */}
        <div className="flex gap-2 mt-3">
          {contact.phones[0] && (
            <a
              href={`tel:${contact.phones[0].number}`}
              className="apple-btn apple-btn-success apple-btn-sm flex-1"
            >
              <Phone className="h-3.5 w-3.5" />
              Позвонить
            </a>
          )}
          {contact.emails[0] && (
            <a
              href={`mailto:${contact.emails[0]}`}
              className="apple-btn apple-btn-secondary apple-btn-sm flex-1"
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </a>
          )}
          {contact.telegramHandle && (
            <a
              href={`https://t.me/${contact.telegramHandle.replace('@', '')}`}
              target="_blank"
              rel="noreferrer"
              className="apple-btn apple-btn-teal apple-btn-sm"
            >
              <Send className="h-3.5 w-3.5" />
              TG
            </a>
          )}
          {contact.whatsappNumber && (
            <a
              href={`https://wa.me/${contact.whatsappNumber.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="apple-btn apple-btn-sm"
              style={{ background: '#25d366', color: '#fff' }}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              WA
            </a>
          )}
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 h-7 w-7 rounded-full bg-black/[0.05] flex items-center justify-center hover:bg-black/10 transition-colors"
        >
          <X className="h-3.5 w-3.5 text-[#636366]" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-black/[0.06] flex-shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 py-2.5 text-[13px] font-medium transition-all border-b-2',
              activeTab === tab.id
                ? 'text-[#007aff] border-[#007aff]'
                : 'text-[#636366] border-transparent hover:text-[#1c1c1e]'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'info' && (
          <div className="p-4 space-y-4">
            {/* Basic info */}
            <div className="apple-card p-4">
              <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-3">Контактная информация</p>
              <div className="space-y-0">
                {contact.phones.map((p, i) => (
                  <FieldRow
                    key={i}
                    icon={<Phone className="h-3.5 w-3.5 text-[#34c759]" />}
                    label={i === 0 ? 'Телефон' : `Телефон ${i + 1}`}
                    value={p.number}
                    link={`tel:${p.number}`}
                  />
                ))}
                {contact.emails.map((e, i) => (
                  <FieldRow
                    key={i}
                    icon={<Mail className="h-3.5 w-3.5 text-[#ff9500]" />}
                    label={i === 0 ? 'Email' : `Email ${i + 1}`}
                    value={e}
                    link={`mailto:${e}`}
                  />
                ))}
                {contact.telegramHandle && (
                  <FieldRow
                    icon={<Send className="h-3.5 w-3.5 text-[#32ade6]" />}
                    label="Telegram"
                    value={contact.telegramHandle}
                    link={`https://t.me/${contact.telegramHandle.replace('@', '')}`}
                  />
                )}
                {contact.whatsappNumber && (
                  <FieldRow
                    icon={<MessageSquare className="h-3.5 w-3.5 text-[#34c759]" />}
                    label="WhatsApp"
                    value={contact.whatsappNumber}
                  />
                )}
                {contact.website && (
                  <FieldRow
                    icon={<Globe className="h-3.5 w-3.5 text-[#007aff]" />}
                    label="Сайт"
                    value={contact.website}
                    link={contact.website}
                  />
                )}
              </div>
            </div>

            {/* Professional info */}
            <div className="apple-card p-4">
              <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-3">Профессиональная информация</p>
              <div className="space-y-0">
                <FieldRow
                  icon={<Building2 className="h-3.5 w-3.5 text-[#007aff]" />}
                  label="Компания"
                  value={contact.company}
                  editable
                  onChange={(v) => updateField('company', v)}
                />
                <FieldRow
                  icon={<Briefcase className="h-3.5 w-3.5 text-[#5856d6]" />}
                  label="Должность"
                  value={contact.position}
                  editable
                  onChange={(v) => updateField('position', v)}
                />
                <FieldRow
                  icon={<Tag className="h-3.5 w-3.5 text-[#ff9500]" />}
                  label="Источник"
                  value={contact.source}
                  editable
                  onChange={(v) => updateField('source', v)}
                />
                <FieldRow
                  icon={<Star className="h-3.5 w-3.5 text-[#ff9500]" />}
                  label="Рейтинг"
                  value={String(contact.score)}
                />
                <FieldRow
                  icon={<Calendar className="h-3.5 w-3.5 text-[#8e8e93]" />}
                  label="Дата добавления"
                  value={formatDate(contact.createdAt)}
                />
              </div>
            </div>

            {/* Notes */}
            {contact.notes && (
              <div className="apple-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-3.5 w-3.5 text-[#636366]" />
                  <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">Заметки</p>
                </div>
                <p className="text-[13px] text-[#1c1c1e] leading-relaxed whitespace-pre-wrap">{contact.notes}</p>
              </div>
            )}

            {/* Custom fields — все поля из Excel */}
            {hasCustomFields && (
              <div className="apple-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">
                    Дополнительные поля ({customFieldEntries.length})
                  </p>
                  {customFieldEntries.length > 6 && (
                    <button
                      onClick={() => setShowAllCustom(!showAllCustom)}
                      className="flex items-center gap-1 text-[11px] text-[#007aff] hover:text-[#0056cc] transition-colors"
                    >
                      {showAllCustom ? (
                        <><ChevronUp className="h-3 w-3" /> Свернуть</>
                      ) : (
                        <><ChevronDown className="h-3 w-3" /> Показать все</>
                      )}
                    </button>
                  )}
                </div>
                <div className="space-y-0">
                  {visibleCustomFields.map(([key, value]) => (
                    <div key={key} className="flex items-start gap-2 py-2 border-b border-black/[0.04] last:border-0">
                      <div className="flex-shrink-0 w-2 h-2 rounded-full bg-[#af52de]/50 mt-1.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-0.5">{key}</p>
                        <p className="text-[13px] text-[#1c1c1e] break-words">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add custom field */}
                {addingField ? (
                  <div className="mt-3 space-y-2">
                    <input
                      autoFocus
                      value={newFieldKey}
                      onChange={(e) => setNewFieldKey(e.target.value)}
                      placeholder="Название поля"
                      className="apple-input text-[13px] h-8"
                    />
                    <input
                      value={newFieldVal}
                      onChange={(e) => setNewFieldVal(e.target.value)}
                      placeholder="Значение"
                      className="apple-input text-[13px] h-8"
                      onKeyDown={(e) => e.key === 'Enter' && addCustomField()}
                    />
                    <div className="flex gap-2">
                      <button onClick={addCustomField} className="apple-btn apple-btn-primary apple-btn-sm flex-1">
                        <Check className="h-3 w-3" /> Сохранить
                      </button>
                      <button onClick={() => setAddingField(false)} className="apple-btn apple-btn-ghost apple-btn-sm">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setAddingField(true)}
                    className="mt-3 flex items-center gap-1.5 text-[12px] text-[#007aff] hover:text-[#0056cc] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Добавить поле
                  </button>
                )}
              </div>
            )}

            {/* No custom fields, just show add button */}
            {!hasCustomFields && (
              <div className="apple-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">Дополнительные поля</p>
                </div>
                {addingField ? (
                  <div className="space-y-2">
                    <input
                      autoFocus
                      value={newFieldKey}
                      onChange={(e) => setNewFieldKey(e.target.value)}
                      placeholder="Название поля"
                      className="apple-input text-[13px] h-8"
                    />
                    <input
                      value={newFieldVal}
                      onChange={(e) => setNewFieldVal(e.target.value)}
                      placeholder="Значение"
                      className="apple-input text-[13px] h-8"
                      onKeyDown={(e) => e.key === 'Enter' && addCustomField()}
                    />
                    <div className="flex gap-2">
                      <button onClick={addCustomField} className="apple-btn apple-btn-primary apple-btn-sm flex-1">
                        <Check className="h-3 w-3" /> Сохранить
                      </button>
                      <button onClick={() => setAddingField(false)} className="apple-btn apple-btn-ghost apple-btn-sm">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setAddingField(true)}
                    className="flex items-center gap-1.5 text-[12px] text-[#007aff] hover:text-[#0056cc] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Добавить поле
                  </button>
                )}
              </div>
            )}

            {/* AI Analysis */}
            {contact.communicationAnalysis && (
              <div className="apple-card p-4" style={{ borderColor: 'rgba(88,86,214,0.2)', background: 'linear-gradient(135deg, rgba(88,86,214,0.03), rgba(0,122,255,0.03))' }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[#5856d6] to-[#007aff] flex items-center justify-center">
                    <span className="text-white text-[9px] font-bold">ИИ</span>
                  </div>
                  <p className="text-[11px] font-semibold text-[#5856d6] uppercase tracking-wider">ИИ-анализ переписки</p>
                  <span className="ml-auto apple-badge badge-purple text-[10px]">
                    {contact.communicationAnalysis.score}/100
                  </span>
                </div>
                <p className="text-[12px] text-[#636366] mb-2">{contact.communicationAnalysis.summary}</p>
                {contact.communicationAnalysis.keyTopics.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {contact.communicationAnalysis.keyTopics.map(topic => (
                      <span key={topic} className="apple-badge badge-blue text-[10px]">{topic}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="p-4">
            <Timeline contactId={contact.id} />
          </div>
        )}

        {activeTab === 'chats' && (
          <div className="flex-1 flex flex-col" style={{ height: '500px' }}>
            <ChatPanel contactId={contact.id} />
          </div>
        )}
      </div>
    </div>
  );
}
