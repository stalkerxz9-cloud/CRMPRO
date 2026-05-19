// ============================================
// ExcelImport — универсальный импорт из Excel
// Полная поддержка всех колонок файла prc_clusters
// ============================================

import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  X, Upload, FileSpreadsheet, CheckCircle, AlertCircle, Info,
  ArrowRight, Download, Eye,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import toast from 'react-hot-toast';
import type { Contact, ContactPhone } from '../types';

interface ParsedRow {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  position: string;
  source: string;
  website: string;
  telegramHandle: string;
  whatsappNumber: string;
  notes: string;
  score: number;
  tags: string[];
  customFields: Record<string, string>;
  _valid: boolean;
  _errors: string[];
  _raw: Record<string, unknown>;
}

// Маппинг названий колонок на поля CRM (поддержка любых вариантов)
const FIELD_MAP: Record<string, keyof ParsedRow> = {
  // Имя
  'имя': 'firstName', 'name': 'firstName', 'first name': 'firstName', 'firstname': 'firstName',
  'first_name': 'firstName', 'fname': 'firstName', 'f_name': 'firstName',
  // Фамилия
  'фамилия': 'lastName', 'surname': 'lastName', 'last name': 'lastName', 'lastname': 'lastName',
  'last_name': 'lastName', 'lname': 'lastName', 'l_name': 'lastName',
  // Телефон
  'телефон': 'phone', 'phone': 'phone', 'phone number': 'phone', 'phonenumber': 'phone',
  'телефоны': 'phone', 'мобильный': 'phone', 'mobile': 'phone', 'cell': 'phone',
  'тел': 'phone', 'tel': 'phone', 'contact': 'phone', 'phone_number': 'phone',
  'номер': 'phone', 'номер телефона': 'phone',
  // Email
  'email': 'email', 'e-mail': 'email', 'электронная почта': 'email', 'почта': 'email',
  'mail': 'email', 'e_mail': 'email',
  // Компания
  'компания': 'company', 'company': 'company', 'организация': 'company', 'firm': 'company',
  'organization': 'company', 'organisation': 'company', 'work': 'company',
  'место работы': 'company', 'employer': 'company',
  // Должность
  'должность': 'position', 'position': 'position', 'job title': 'position', 'title': 'position',
  'job': 'position', 'role': 'position', 'роль': 'position', 'профессия': 'position',
  // Источник
  'источник': 'source', 'source': 'source', 'channel': 'source', 'канал': 'source',
  'откуда': 'source', 'utm_source': 'source', 'lead source': 'source',
  // Сайт
  'сайт': 'website', 'website': 'website', 'url': 'website', 'web': 'website', 'ссылка': 'website',
  // Telegram
  'telegram': 'telegramHandle', 'телеграм': 'telegramHandle', 'tg': 'telegramHandle',
  'telegram handle': 'telegramHandle', 'tg_handle': 'telegramHandle',
  // WhatsApp
  'whatsapp': 'whatsappNumber', 'ватсап': 'whatsappNumber', 'wa': 'whatsappNumber',
  'whatsapp number': 'whatsappNumber',
  // Заметки
  'заметки': 'notes', 'notes': 'notes', 'note': 'notes', 'комментарий': 'notes',
  'comment': 'notes', 'описание': 'notes', 'description': 'notes', 'info': 'notes',
  'информация': 'notes', 'примечание': 'notes',
  // Рейтинг
  'рейтинг': 'score', 'score': 'score', 'оценка': 'score', 'балл': 'score',
  'rating': 'score', 'quality': 'score',
  // Теги
  'теги': 'tags', 'tags': 'tags', 'tag': 'tags', 'метки': 'tags', 'категория': 'tags',
  'category': 'tags', 'group': 'tags', 'группа': 'tags', 'labels': 'tags',
};

// Поля которые НЕ идут в customFields (стандартные)
const STANDARD_FIELDS = new Set<keyof ParsedRow>([
  'firstName', 'lastName', 'phone', 'email', 'company', 'position',
  'source', 'website', 'telegramHandle', 'whatsappNumber', 'notes', 'score', 'tags',
]);

function normalizeKey(key: string): string {
  return key.toLowerCase().trim().replace(/\s+/g, ' ');
}

function parseScore(val: unknown): number {
  if (val === null || val === undefined || val === '') return 50;
  const n = Number(val);
  if (isNaN(n)) return 50;
  return Math.min(100, Math.max(0, Math.round(n)));
}

function parseTags(val: unknown): string[] {
  if (!val) return ['Импорт'];
  const str = String(val).trim();
  if (!str) return ['Импорт'];
  const tags = str.split(/[,;|\/]/).map(t => t.trim()).filter(Boolean);
  return tags.length ? [...tags, 'Импорт'] : ['Импорт'];
}

function formatPhone(raw: unknown): string {
  if (!raw) return '';
  let s = String(raw).trim();
  // Убираем всё кроме цифр и +
  const digits = s.replace(/[^\d+]/g, '');
  if (!digits) return s; // вернём как есть если нет цифр
  // Если начинается с 8 и длина 11 — заменяем на +7
  if (digits.startsWith('8') && digits.length === 11) {
    return '+7 (' + digits.slice(1, 4) + ') ' + digits.slice(4, 7) + '-' + digits.slice(7, 9) + '-' + digits.slice(9);
  }
  if (digits.startsWith('7') && digits.length === 11) {
    return '+7 (' + digits.slice(1, 4) + ') ' + digits.slice(4, 7) + '-' + digits.slice(7, 9) + '-' + digits.slice(9);
  }
  if (digits.startsWith('+7') && digits.replace('+', '').length === 11) {
    const d = digits.replace('+7', '');
    return '+7 (' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6, 8) + '-' + d.slice(8);
  }
  return s;
}

function parseFullName(val: unknown): { firstName: string; lastName: string } {
  const s = String(val ?? '').trim();
  if (!s) return { firstName: '', lastName: '' };
  const parts = s.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

function parseRow(raw: Record<string, unknown>, headers: string[]): ParsedRow {
  const result: ParsedRow = {
    firstName: '', lastName: '', phone: '', email: '', company: '',
    position: '', source: '', website: '', telegramHandle: '', whatsappNumber: '',
    notes: '', score: 50, tags: ['Импорт'], customFields: {},
    _valid: true, _errors: [], _raw: raw,
  };

  for (const header of headers) {
    const val = raw[header];
    if (val === null || val === undefined || val === '') continue;
    const normalizedKey = normalizeKey(header);
    const mappedField = FIELD_MAP[normalizedKey];

    if (mappedField && STANDARD_FIELDS.has(mappedField)) {
      // Особые случаи
      if (mappedField === 'score') {
        result.score = parseScore(val);
      } else if (mappedField === 'tags') {
        result.tags = parseTags(val);
      } else if (mappedField === 'phone') {
        const existing = result.phone;
        const formatted = formatPhone(val);
        if (!existing) result.phone = formatted;
        // если уже есть телефон, добавим в customFields
        else if (formatted && formatted !== existing) {
          result.customFields['Телефон 2'] = formatted;
        }
      } else {
        (result as unknown as Record<string, unknown>)[mappedField] = String(val).trim();
      }
    } else {
      // Попробуем распознать "ФИО" или "Полное имя"
      const lk = normalizedKey;
      if (lk === 'фио' || lk === 'полное имя' || lk === 'full name' || lk === 'fullname' || lk === 'имя и фамилия') {
        const { firstName, lastName } = parseFullName(val);
        if (!result.firstName) result.firstName = firstName;
        if (!result.lastName) result.lastName = lastName;
      } else {
        // Всё остальное — customFields
        result.customFields[header] = String(val).trim();
      }
    }
  }

  // Пробуем извлечь имя/фамилию из разных вариантов если пустые
  if (!result.firstName) {
    // Ищем в customFields
    for (const key of Object.keys(result.customFields)) {
      const nk = normalizeKey(key);
      if (nk.includes('имя') || nk.includes('name')) {
        result.firstName = result.customFields[key] || '';
        delete result.customFields[key];
        break;
      }
    }
  }

  // Валидация
  if (!result.firstName && !result.lastName) {
    result._valid = false;
    result._errors.push('Нет имени');
  }
  if (!result.phone && !result.email) {
    result._valid = false;
    result._errors.push('Нет контактов');
  }

  return result;
}

function parseExcel(file: File): Promise<{ rows: ParsedRow[]; headers: string[]; sheetName: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });

        // Берём первый лист
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Конвертируем в JSON с заголовками
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
          raw: false,
          defval: '',
        });

        if (jsonData.length === 0) {
          reject(new Error('Файл пустой или не содержит данных'));
          return;
        }

        // Собираем все заголовки
        const headers = Object.keys(jsonData[0]);

        // Парсим строки
        const rows = jsonData.slice(0, 500).map(row => parseRow(row, headers));

        resolve({ rows, headers, sheetName });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Ошибка чтения файла'));
    reader.readAsArrayBuffer(file);
  });
}

interface ExcelImportProps {
  onClose: () => void;
}

export function ExcelImport({ onClose }: ExcelImportProps) {
  const { importContacts } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<ParsedRow[] | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [sheetName, setSheetName] = useState('');
  const [fileName, setFileName] = useState('');
  const [imported, setImported] = useState(false);
  const [showAllColumns, setShowAllColumns] = useState(false);

  const validCount = preview?.filter(r => r._valid).length ?? 0;
  const invalidCount = preview?.filter(r => !r._valid).length ?? 0;

  // Все ключи из customFields по всем строкам
  const allCustomKeys = preview
    ? [...new Set(preview.flatMap(r => Object.keys(r.customFields)))]
    : [];

  const handleFile = async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      toast.error('Поддерживаются только файлы .xlsx, .xls');
      return;
    }
    setLoading(true);
    setFileName(file.name);
    try {
      const { rows, headers: h, sheetName: sn } = await parseExcel(file);
      setPreview(rows);
      setHeaders(h);
      setSheetName(sn);
    } catch (err) {
      toast.error('Ошибка при чтении файла: ' + (err instanceof Error ? err.message : 'неизвестная ошибка'));
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleImport = () => {
    if (!preview) return;
    const valid = preview.filter(r => r._valid);
    if (valid.length === 0) {
      toast.error('Нет валидных строк для импорта');
      return;
    }

    const contacts: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>[] = valid.map(row => {
      const phones: ContactPhone[] = [];
      if (row.phone) {
        phones.push({ number: row.phone, type: 'mobile', isPrimary: true });
      }
      // Дополнительные телефоны из customFields
      if (row.customFields['Телефон 2']) {
        phones.push({ number: row.customFields['Телефон 2'], type: 'work' });
        delete row.customFields['Телефон 2'];
      }

      const emails: string[] = [];
      if (row.email) emails.push(row.email);

      // Очищаем customFields от пустых значений
      const cleanCustomFields: Record<string, string> = {};
      for (const [k, v] of Object.entries(row.customFields)) {
        if (v && v.trim()) cleanCustomFields[k] = v.trim();
      }

      return {
        firstName: row.firstName || 'Неизвестно',
        lastName: row.lastName || '',
        company: row.company || undefined,
        position: row.position || undefined,
        emails,
        phones,
        tags: row.tags,
        source: row.source || 'Excel',
        website: row.website || undefined,
        telegramHandle: row.telegramHandle || undefined,
        whatsappNumber: row.whatsappNumber || undefined,
        emailAddress: row.email || undefined,
        notes: row.notes || undefined,
        score: row.score,
        createdBy: 'u1',
        customFields: cleanCustomFields,
      };
    });

    const count = importContacts(contacts, fileName);
    toast.success(`✅ Импортировано ${count} контактов из "${fileName}"`);
    setImported(true);
  };

  return (
    <div className="flex flex-col max-h-[90vh] animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-black/[0.06] flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-[12px] flex items-center justify-center" style={{ background: 'rgba(175,82,222,0.12)' }}>
            <FileSpreadsheet className="h-5 w-5 text-[#af52de]" />
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-[#1c1c1e]">Импорт из Excel</h2>
            <p className="text-[12px] text-[#8e8e93]">Загрузите .xlsx файл с контактами</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="h-7 w-7 rounded-full bg-black/[0.05] flex items-center justify-center hover:bg-black/10 transition-colors"
        >
          <X className="h-3.5 w-3.5 text-[#636366]" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {imported ? (
          // Успешный импорт
          <div className="text-center py-12 space-y-4">
            <div className="h-16 w-16 rounded-full bg-[#34c759]/15 flex items-center justify-center mx-auto">
              <CheckCircle className="h-8 w-8 text-[#34c759]" />
            </div>
            <div>
              <p className="text-[18px] font-bold text-[#1c1c1e]">Импорт завершён!</p>
              <p className="text-[13px] text-[#636366] mt-1">
                {validCount} контактов добавлено в CRM из файла «{fileName}»
              </p>
              {allCustomKeys.length > 0 && (
                <p className="text-[12px] text-[#af52de] mt-2">
                  Дополнительных полей: {allCustomKeys.length} ({allCustomKeys.slice(0, 5).join(', ')}{allCustomKeys.length > 5 ? '...' : ''})
                </p>
              )}
            </div>
            <button onClick={onClose} className="apple-btn apple-btn-primary apple-btn-md mx-auto">
              <ArrowRight className="h-4 w-4" />
              Перейти к контактам
            </button>
          </div>
        ) : !preview ? (
          // Загрузка файла
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={cn(
                'border-2 border-dashed rounded-[16px] p-10 text-center cursor-pointer transition-all duration-200',
                isDragging
                  ? 'border-[#007aff] bg-[#007aff]/[0.06] scale-[1.01]'
                  : 'border-black/15 hover:border-[#007aff]/60 hover:bg-black/[0.02]'
              )}
            >
              {loading ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="h-8 w-8 border-2 border-[#007aff]/30 border-t-[#007aff] rounded-full animate-spin" />
                  <p className="text-[14px] text-[#636366]">Обработка файла...</p>
                </div>
              ) : (
                <>
                  <Upload className="h-10 w-10 text-[#8e8e93] mx-auto mb-3 opacity-50" />
                  <p className="text-[15px] font-semibold text-[#1c1c1e] mb-1">
                    {isDragging ? 'Отпустите файл' : 'Загрузить Excel-файл'}
                  </p>
                  <p className="text-[13px] text-[#8e8e93]">
                    Перетащите .xlsx или .xls файл, или нажмите здесь
                  </p>
                  <p className="text-[12px] text-[#8e8e93] mt-1">Максимум 500 строк</p>
                </>
              )}
            </div>

            {/* Info */}
            <div className="bg-[#f0f4ff] rounded-[14px] p-4 space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <Info className="h-4 w-4 text-[#007aff]" />
                <span className="text-[13px] font-semibold text-[#007aff]">Поддерживаемые колонки</span>
              </div>
              <p className="text-[12px] text-[#636366]">
                <strong>Стандартные:</strong> Имя, Фамилия, ФИО, Телефон, Email, Компания, Должность, Источник, Сайт, Telegram, WhatsApp, Заметки, Рейтинг, Теги
              </p>
              <p className="text-[12px] text-[#636366]">
                <strong>Автоматически:</strong> все остальные колонки сохраняются как дополнительные поля в карточке контакта
              </p>
              <p className="text-[12px] text-[#8e8e93]">
                Поля «Имя/ФИО» и «Телефон/Email» обязательны. Поддерживаются любые названия колонок (RU/EN).
              </p>
            </div>
          </>
        ) : (
          // Предпросмотр
          <>
            {/* Summary bar */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 bg-black/[0.04] rounded-[10px] px-3 py-1.5">
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#636366]" />
                <span className="text-[12px] font-medium text-[#636366] truncate max-w-[200px]">{fileName}</span>
                {sheetName && <span className="text-[11px] text-[#8e8e93]">({sheetName})</span>}
              </div>
              <span className="apple-badge badge-gray">{preview.length} строк</span>
              <span className="apple-badge badge-green">{validCount} готово</span>
              {invalidCount > 0 && <span className="apple-badge badge-red">{invalidCount} ошибок</span>}
              {allCustomKeys.length > 0 && (
                <span className="apple-badge badge-purple">+{allCustomKeys.length} доп. полей</span>
              )}
              <span className="apple-badge badge-blue">{headers.length} колонок</span>
            </div>

            {/* Columns detected */}
            <div className="bg-[#f5f0ff] rounded-[14px] p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-[#af52de] flex-shrink-0" />
                <p className="text-[12px] font-semibold text-[#af52de]">Обнаружены колонки ({headers.length})</p>
                {headers.length > 8 && (
                  <button
                    onClick={() => setShowAllColumns(!showAllColumns)}
                    className="ml-auto text-[11px] text-[#af52de] hover:underline flex items-center gap-1"
                  >
                    <Eye className="h-3 w-3" />
                    {showAllColumns ? 'Скрыть' : 'Показать все'}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(showAllColumns ? headers : headers.slice(0, 8)).map(h => {
                  const isStandard = FIELD_MAP[normalizeKey(h)] !== undefined;
                  return (
                    <span
                      key={h}
                      className={cn('text-[11px] px-2 py-0.5 rounded-full font-medium',
                        isStandard
                          ? 'bg-[#007aff]/10 text-[#007aff]'
                          : 'bg-[#af52de]/10 text-[#af52de]'
                      )}
                    >
                      {h}
                    </span>
                  );
                })}
                {!showAllColumns && headers.length > 8 && (
                  <span className="text-[11px] text-[#8e8e93]">+{headers.length - 8} ещё</span>
                )}
              </div>
              <p className="text-[11px] text-[#636366]">
                <span className="text-[#007aff] font-semibold">■</span> стандартные поля &nbsp;
                <span className="text-[#af52de] font-semibold">■</span> дополнительные поля
              </p>
            </div>

            {/* Table preview */}
            <div className="overflow-x-auto rounded-[14px] border border-black/[0.06]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/[0.06] bg-[#f8f8f8]">
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider whitespace-nowrap">Имя</th>
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider whitespace-nowrap">Телефон</th>
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider whitespace-nowrap">Email</th>
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider whitespace-nowrap">Компания</th>
                    {allCustomKeys.slice(0, 3).map((k) => (
                      <th key={k} className="px-3 py-2.5 text-[11px] font-semibold text-[#af52de] uppercase tracking-wider whitespace-nowrap max-w-[120px]">
                        {k}
                      </th>
                    ))}
                    {allCustomKeys.length > 3 && (
                      <th className="px-3 py-2.5 text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">
                        +{allCustomKeys.length - 3} полей
                      </th>
                    )}
                    <th className="px-3 py-2.5 text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.slice(0, 50).map((row, i) => (
                    <tr
                      key={i}
                      className={cn(
                        'border-b border-black/[0.04] transition-colors',
                        !row._valid ? 'bg-[#fff0ef]' : 'hover:bg-black/[0.01]'
                      )}
                    >
                      <td className="px-3 py-2 text-[13px] font-medium text-[#1c1c1e] whitespace-nowrap">
                        {row.firstName} {row.lastName}
                      </td>
                      <td className="px-3 py-2 text-[12px] text-[#636366] whitespace-nowrap">{row.phone || '—'}</td>
                      <td className="px-3 py-2 text-[12px] text-[#636366] max-w-[160px] truncate">{row.email || '—'}</td>
                      <td className="px-3 py-2 text-[12px] text-[#636366] max-w-[140px] truncate">{row.company || '—'}</td>
                      {allCustomKeys.slice(0, 3).map((k) => (
                        <td key={k} className="px-3 py-2 text-[12px] text-[#636366] max-w-[120px] truncate">
                          {row.customFields[k] || '—'}
                        </td>
                      ))}
                      {allCustomKeys.length > 3 && (
                        <td className="px-3 py-2 text-[12px] text-[#8e8e93]">
                          {Object.keys(row.customFields).length} полей
                        </td>
                      )}
                      <td className="px-3 py-2">
                        {row._valid ? (
                          <span className="apple-badge badge-green flex items-center gap-1 w-fit">
                            <CheckCircle className="h-3 w-3" /> OK
                          </span>
                        ) : (
                          <span className="apple-badge badge-red flex items-center gap-1 w-fit text-[10px]">
                            <AlertCircle className="h-3 w-3" /> {row._errors[0]}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {preview.length > 50 && (
                <div className="px-4 py-2 text-[12px] text-[#8e8e93] bg-[#f8f8f8] text-center border-t border-black/[0.04]">
                  Показано 50 из {preview.length} строк
                </div>
              )}
            </div>

            {allCustomKeys.length > 0 && (
              <div className="flex items-start gap-2 bg-[#f5f0ff] rounded-[12px] p-3">
                <Info className="h-4 w-4 text-[#af52de] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[12px] text-[#636366]">
                    Обнаружены дополнительные поля:{' '}
                    <strong className="text-[#af52de]">{allCustomKeys.join(', ')}</strong>.
                    Все они будут сохранены в карточке каждого контакта и будут отображаться в разделе «Дополнительные поля».
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer actions */}
      {preview && !imported && (
        <div className="p-5 border-t border-black/[0.06] flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => { setPreview(null); setFileName(''); setHeaders([]); }}
            className="apple-btn apple-btn-ghost apple-btn-md"
          >
            <Upload className="h-4 w-4" />
            Другой файл
          </button>
          <div className="flex-1" />
          <button onClick={onClose} className="apple-btn apple-btn-ghost apple-btn-md">
            Отмена
          </button>
          <button
            onClick={handleImport}
            disabled={validCount === 0}
            className="apple-btn apple-btn-purple apple-btn-md"
          >
            <Download className="h-4 w-4" />
            Импортировать {validCount} контактов
          </button>
        </div>
      )}
    </div>
  );
}
