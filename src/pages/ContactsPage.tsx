import { useState } from 'react';
import { Search, Upload, Download, Users2, Star, Tag, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getInitials, getScoreColor, formatTimeAgo } from '../utils/formatters';
import { ContactCard } from '../components/ContactCard';
import { ExcelImport } from '../components/ExcelImport';
import type { Contact } from '../types';

const TAG_FILTERS = ['Все', 'VIP', 'Горячий лид', 'Тёплый лид', 'Холодный лид', 'Новый лид', 'Импорт'];

function ContactRow({ contact, onClick }: { contact: Contact; onClick: () => void }) {
  const score = contact.score;
  const color = getScoreColor(score);

  return (
    <div
      onClick={onClick}
      className="apple-card apple-card-interactive p-4 flex items-center gap-4 cursor-pointer"
    >
      <div
        className="apple-avatar h-11 w-11 text-[14px] text-white flex-shrink-0"
        style={{ background: `linear-gradient(135deg, ${color}, ${color}99)` }}
      >
        {getInitials(`${contact.firstName} ${contact.lastName}`)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-[14px] font-semibold text-[#1c1c1e] truncate">
            {contact.firstName} {contact.lastName}
          </p>
          {contact.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="apple-badge badge-blue text-[10px] hidden sm:inline-flex">{tag}</span>
          ))}
        </div>
        <p className="text-[12px] text-[#636366] truncate mt-0.5">
          {[contact.position, contact.company].filter(Boolean).join(' · ')}
        </p>
        <p className="text-[11px] text-[#8e8e93] mt-0.5">
          {contact.phones[0]?.number ?? contact.emails[0] ?? '—'}
        </p>
        {/* Show custom fields count if any */}
        {contact.customFields && Object.keys(contact.customFields).length > 0 && (
          <p className="text-[10px] text-[#af52de] mt-0.5">
            +{Object.keys(contact.customFields).length} доп. полей
          </p>
        )}
      </div>

      <div className="flex-shrink-0 text-center">
        <div
          className="h-9 w-9 rounded-full flex items-center justify-center text-white text-[12px] font-bold"
          style={{ background: `linear-gradient(135deg, ${color}, ${color}99)` }}
        >
          {score}
        </div>
      </div>

      <div className="flex-shrink-0 text-right hidden md:block">
        <p className="text-[11px] text-[#8e8e93]">{formatTimeAgo(contact.updatedAt)}</p>
        {contact.source && <p className="text-[11px] text-[#8e8e93]">{contact.source}</p>}
      </div>
    </div>
  );
}

export function ContactsPage() {
  const { contacts, activities, searchQuery, setSearchQuery } = useStore();
  const [tagFilter, setTagFilter] = useState('Все');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showImport, setShowImport] = useState(false);

  const importCount = activities.filter(a => a.type === 'import').length;

  const filtered = contacts.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q ||
      c.firstName.toLowerCase().includes(q) ||
      c.lastName.toLowerCase().includes(q) ||
      c.company?.toLowerCase().includes(q) ||
      c.phones.some(p => p.number.includes(q)) ||
      c.emails.some(e => e.toLowerCase().includes(q)) ||
      // Поиск по дополнительным полям
      Object.values(c.customFields ?? {}).some(v => v.toLowerCase().includes(q));

    const matchesTag = tagFilter === 'Все' || c.tags.includes(tagFilter);
    return matchesSearch && matchesTag;
  });

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-[#1c1c1e] tracking-tight">Контакты</h1>
          <p className="text-[13px] text-[#8e8e93] mt-0.5">{contacts.length} контактов в базе</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowImport(true)}
            className="apple-btn apple-btn-purple apple-btn-md"
          >
            <Upload className="h-4 w-4" />
            Импорт Excel
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Users2, label: 'Всего',   value: contacts.length, color: '#007aff' },
          { icon: Star,   label: 'VIP',     value: contacts.filter(c => c.tags.includes('VIP')).length, color: '#ff9500' },
          { icon: Tag,    label: 'Горячие', value: contacts.filter(c => c.tags.includes('Горячий лид')).length, color: '#ff3b30' },
          { icon: Download, label: 'Из Excel', value: importCount, color: '#af52de' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="apple-card p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-[10px] flex items-center justify-center" style={{ background: `${color}15` }}>
              <Icon className="h-4 w-4" style={{ color }} />
            </div>
            <div>
              <p className="text-[11px] text-[#8e8e93] font-semibold">{label}</p>
              <p className="text-[20px] font-bold text-[#1c1c1e] leading-tight">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8e8e93] pointer-events-none" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по имени, компании, телефону, любым полям..."
            className="apple-input pl-9 text-[13px] h-9"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8e8e93]">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {TAG_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setTagFilter(f)}
              className={cn(
                'px-3 py-1.5 rounded-[10px] text-[12px] font-medium transition-all',
                tagFilter === f
                  ? 'bg-[#007aff] text-white'
                  : 'bg-black/[0.05] text-[#636366] hover:bg-black/10'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="text-[12px] text-[#8e8e93]">{filtered.length} результатов</div>

      {/* Contacts list */}
      <div className="space-y-2">
        {filtered.map((contact) => (
          <ContactRow
            key={contact.id}
            contact={contact}
            onClick={() => setSelectedContact(contact)}
          />
        ))}
        {filtered.length === 0 && (
          <div className="apple-card p-10 text-center">
            <Users2 className="h-10 w-10 text-[#8e8e93] mx-auto mb-3 opacity-40" />
            <p className="text-[14px] font-medium text-[#636366]">Контакты не найдены</p>
            <p className="text-[12px] text-[#8e8e93] mt-1">Измените фильтры или импортируйте данные из Excel</p>
          </div>
        )}
      </div>

      {/* Contact card modal */}
      {selectedContact && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedContact(null)}>
          <div className="modal-content max-w-lg w-full relative">
            <ContactCard
              contact={selectedContact}
              onClose={() => setSelectedContact(null)}
            />
          </div>
        </div>
      )}

      {/* Excel Import modal */}
      {showImport && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowImport(false)}>
          <div className="modal-content max-w-3xl w-full relative">
            <ExcelImport onClose={() => setShowImport(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
