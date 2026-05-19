// ============================================
// Мок-данные для демонстрации CRM системы
// ============================================

import type {
  User,
  Contact,
  Call,
  CallAnalysis,
  Activity,
  DashboardStats,
  CallsByDay,
  ManagerStats,
  ChatMessage,
} from '../types';

// Пользователи
export const MOCK_USERS: User[] = [
  { id: 'u1', email: 'admin@crmpro.ru', fullName: 'Александр Иванов', role: 'admin', phone: '+7 (495) 123-45-67', createdAt: '2024-01-15T08:00:00Z' },
  { id: 'u2', email: 'manager1@crmpro.ru', fullName: 'Мария Петрова', role: 'manager', phone: '+7 (495) 123-45-68', createdAt: '2024-01-20T09:00:00Z' },
  { id: 'u3', email: 'manager2@crmpro.ru', fullName: 'Дмитрий Сидоров', role: 'manager', phone: '+7 (495) 123-45-69', createdAt: '2024-02-01T10:00:00Z' },
  { id: 'u4', email: 'operator@crmpro.ru', fullName: 'Анна Козлова', role: 'operator', phone: '+7 (495) 123-45-70', createdAt: '2024-02-10T11:00:00Z' },
];

// Контакты
export const MOCK_CONTACTS: Contact[] = [
  {
    id: 'c1',
    firstName: 'Сергей',
    lastName: 'Морозов',
    company: 'ООО ТехноСтарт',
    position: 'Генеральный директор',
    emails: ['morozov@technostart.ru', 's.morozov@gmail.com'],
    phones: [
      { number: '+7 (916) 234-56-78', type: 'mobile', isPrimary: true },
      { number: '+7 (495) 765-43-21', type: 'work' },
    ],
    tags: ['VIP', 'Горячий лид', 'B2B'],
    source: 'Выставка',
    score: 85,
    telegramHandle: '@smorozov',
    telegramChatId: 'tg_c1',
    emailAddress: 'morozov@technostart.ru',
    notes: 'Заинтересован в годовой лицензии. Бюджет утверждён.',
    createdBy: 'u2',
    createdAt: '2024-03-10T10:00:00Z',
    updatedAt: '2024-06-15T14:30:00Z',
    customFields: {
      'Дата рождения': '15.03.1978',
      'Регион': 'Москва',
      'Бюджет': '500 000 руб/год',
    },
  },
  {
    id: 'c2',
    firstName: 'Елена',
    lastName: 'Волкова',
    company: 'АО МедиаГрупп',
    position: 'Директор по маркетингу',
    emails: ['volkova@mediagroup.ru'],
    phones: [{ number: '+7 (903) 456-78-90', type: 'mobile', isPrimary: true }],
    tags: ['Холодный лид', 'B2B'],
    source: 'Входящий звонок',
    score: 42,
    emailAddress: 'volkova@mediagroup.ru',
    notes: 'Нужно перезвонить на следующей неделе.',
    createdBy: 'u2',
    createdAt: '2024-04-05T11:00:00Z',
    updatedAt: '2024-06-10T09:00:00Z',
    customFields: {
      'Комментарий': 'Рассматривает несколько поставщиков',
    },
  },
  {
    id: 'c3',
    firstName: 'Павел',
    lastName: 'Новиков',
    company: 'ИП Новиков П.А.',
    position: 'Владелец',
    emails: ['pavel.novikov@mail.ru'],
    phones: [{ number: '+7 (926) 567-89-01', type: 'mobile', isPrimary: true }],
    tags: ['Тёплый лид', 'B2C'],
    source: 'Реклама ВКонтакте',
    score: 68,
    telegramHandle: '@pnovikov',
    telegramChatId: 'tg_c3',
    whatsappNumber: '+79265678901',
    createdBy: 'u3',
    createdAt: '2024-05-01T12:00:00Z',
    updatedAt: '2024-06-12T16:00:00Z',
  },
  {
    id: 'c4',
    firstName: 'Татьяна',
    lastName: 'Лебедева',
    company: 'ЗАО ФинансСервис',
    position: 'Финансовый директор',
    emails: ['lebedeva@finservice.ru', 't.lebedeva@yandex.ru'],
    phones: [
      { number: '+7 (985) 678-90-12', type: 'mobile', isPrimary: true },
      { number: '+7 (495) 234-56-78', type: 'work' },
    ],
    tags: ['VIP', 'Постоянный клиент', 'B2B'],
    source: 'Рекомендация',
    score: 95,
    website: 'https://finservice.ru',
    telegramHandle: '@tlebedeva',
    telegramChatId: 'tg_c4',
    emailAddress: 'lebedeva@finservice.ru',
    whatsappNumber: '+79856789012',
    notes: 'Стратегический клиент. Ведёт переговоры с топ-менеджментом.',
    createdBy: 'u1',
    createdAt: '2024-01-20T13:00:00Z',
    updatedAt: '2024-06-20T10:00:00Z',
    customFields: {
      'Дата рождения': '22.07.1975',
      'Регион': 'Санкт-Петербург',
      'Отрасль': 'Финансы',
      'Число сотрудников': '250+',
    },
    communicationAnalysis: {
      summary: 'Клиент активно ведёт переговоры о расширении контракта. Настроен позитивно.',
      sentiment: 'positive',
      score: 88,
      keyTopics: ['Расширение контракта', 'Интеграция 1С', 'Техподдержка'],
      suggestedActions: ['Подготовить КП на интеграцию 1С', 'Назначить встречу'],
      processedAt: '2024-06-20T10:00:00Z',
    },
  },
  {
    id: 'c5',
    firstName: 'Игорь',
    lastName: 'Зайцев',
    company: 'ООО СтройМастер',
    position: 'Руководитель проектов',
    emails: ['zaitsev@stroymaster.ru'],
    phones: [{ number: '+7 (967) 789-01-23', type: 'mobile', isPrimary: true }],
    tags: ['Новый лид', 'B2B'],
    source: 'SEO / Органика',
    score: 30,
    createdBy: 'u3',
    createdAt: '2024-06-01T14:00:00Z',
    updatedAt: '2024-06-18T11:00:00Z',
  },
  {
    id: 'c6',
    firstName: 'Ольга',
    lastName: 'Соколова',
    company: 'ООО РитейлПлюс',
    position: 'Коммерческий директор',
    emails: ['sokolova@retailplus.ru'],
    phones: [
      { number: '+7 (909) 890-12-34', type: 'mobile', isPrimary: true },
      { number: '+7 (812) 345-67-89', type: 'work' },
    ],
    tags: ['VIP', 'Горячий лид'],
    source: 'Партнёры',
    score: 78,
    telegramHandle: '@osokolova',
    telegramChatId: 'tg_c6',
    emailAddress: 'sokolova@retailplus.ru',
    notes: 'Готова к демо-презентации.',
    createdBy: 'u2',
    createdAt: '2024-05-15T15:00:00Z',
    updatedAt: '2024-06-19T14:00:00Z',
    customFields: {
      'Источник рекомендации': 'Партнёр «БизнесПро»',
      'Планируемый старт': 'Q3 2024',
    },
  },
];

export const MOCK_ANALYSES: CallAnalysis[] = [
  {
    id: 'an1',
    callId: 'call1',
    transcription: [
      { speaker: 'operator', text: 'Здравствуйте, Сергей Анатольевич! Меня зовут Мария, компания CRM Pro. Удобно сейчас говорить?', startTime: 0, endTime: 5 },
      { speaker: 'client', text: 'Да, добрый день. Слушаю вас.', startTime: 6, endTime: 9 },
      { speaker: 'operator', text: 'Отлично! Вы интересовались нашим решением на выставке TechForum. Актуально ли для вас автоматизация продаж?', startTime: 10, endTime: 18 },
      { speaker: 'client', text: 'Да, нас очень интересует. У нас 15 менеджеров, и мы теряем много звонков.', startTime: 19, endTime: 28 },
      { speaker: 'operator', text: 'Наша система решает именно эту задачу — все звонки фиксируются, записываются, а ИИ анализирует каждый разговор.', startTime: 29, endTime: 40 },
      { speaker: 'client', text: 'Звучит интересно. А сколько стоит? Нам нужно что-то в пределах 50 тысяч в месяц.', startTime: 41, endTime: 48 },
      { speaker: 'operator', text: 'Для 15 пользователей у нас есть тариф Бизнес за 45 000 рублей в месяц.', startTime: 49, endTime: 58 },
      { speaker: 'client', text: 'Отлично, укладывается в бюджет. Когда можем провести демонстрацию?', startTime: 59, endTime: 64 },
    ],
    summary: 'Успешный звонок: клиент подтвердил интерес к CRM, бюджет соответствует тарифу, договорились о демонстрации.',
    sentiment: 'positive',
    score: 88,
    objections: [],
    checklistPassed: ['Приветствие по скрипту', 'Выявление потребности', 'Презентация решения', 'Работа с ценой', 'Назначение встречи'],
    checklistFailed: [],
    entities: { product: 'Тариф Бизнес', amount: '45 000 руб/мес', date: 'Понедельник 11:00', nextAction: 'Демонстрация продукта' },
    modelUsed: 'YandexGPT (Mock)',
    processedAt: '2024-06-20T11:15:00Z',
  },
];

export const MOCK_CALLS: Call[] = [
  {
    id: 'call1', contactId: 'c1', contact: MOCK_CONTACTS[0], userId: 'u2', user: MOCK_USERS[1],
    type: 'outgoing', status: 'completed', phoneNumber: '+7 (916) 234-56-78', duration: 342,
    startedAt: '2024-06-20T11:00:00Z', endedAt: '2024-06-20T11:05:42Z',
    recordingUrl: 'https://mock-storage.crmpro.ru/recordings/call1.mp3',
    recordingStatus: 'processed', providerCallId: 'mcn-001', providerName: 'MCN Telecom',
    analysisStatus: 'completed', analysis: MOCK_ANALYSES[0],
  },
  {
    id: 'call2', contactId: 'c2', contact: MOCK_CONTACTS[1], userId: 'u2', user: MOCK_USERS[1],
    type: 'incoming', status: 'missed', phoneNumber: '+7 (903) 456-78-90', duration: 0,
    startedAt: '2024-06-20T09:15:00Z',
    recordingStatus: 'pending', providerCallId: 'mcn-002', providerName: 'MCN Telecom',
    analysisStatus: 'pending',
  },
  {
    id: 'call3', contactId: 'c4', contact: MOCK_CONTACTS[3], userId: 'u3', user: MOCK_USERS[2],
    type: 'outgoing', status: 'completed', phoneNumber: '+7 (985) 678-90-12', duration: 187,
    startedAt: '2024-06-19T14:30:00Z', endedAt: '2024-06-19T14:33:07Z',
    recordingUrl: 'https://mock-storage.crmpro.ru/recordings/call3.mp3',
    recordingStatus: 'downloaded', providerCallId: 'mcn-003', providerName: 'MCN Telecom',
    analysisStatus: 'processing',
  },
  {
    id: 'call4', contactId: 'c6', contact: MOCK_CONTACTS[5], userId: 'u2', user: MOCK_USERS[1],
    type: 'incoming', status: 'completed', phoneNumber: '+7 (909) 890-12-34', duration: 423,
    startedAt: '2024-06-18T16:00:00Z', endedAt: '2024-06-18T16:07:03Z',
    recordingUrl: 'https://mock-storage.crmpro.ru/recordings/call4.mp3',
    recordingStatus: 'processed', providerCallId: 'mcn-004', providerName: 'MCN Telecom',
    analysisStatus: 'completed',
  },
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'act1', contactId: 'c1', userId: 'u2', user: MOCK_USERS[1],
    type: 'call', callId: 'call1', title: 'Исходящий звонок',
    description: 'Обсудили потребности клиента. Договорились о демонстрации на следующей неделе.',
    completed: true, priority: 'high', createdAt: '2024-06-20T11:06:00Z',
  },
  {
    id: 'act2', contactId: 'c4', userId: 'u1', user: MOCK_USERS[0],
    type: 'meeting', title: 'Встреча в офисе',
    description: 'Презентация расширенного функционала. Обсуждение интеграции с 1С.',
    dueDate: '2024-07-05T10:00:00Z', completed: false, priority: 'high', createdAt: '2024-06-19T09:00:00Z',
  },
  {
    id: 'act3', contactId: 'c2', userId: 'u2', user: MOCK_USERS[1],
    type: 'task', title: 'Перезвонить',
    description: 'Связаться по вопросу коммерческого предложения.',
    dueDate: '2024-06-25T14:00:00Z', completed: false, priority: 'medium', createdAt: '2024-06-10T09:00:00Z',
  },
  {
    id: 'act4', contactId: 'c6', userId: 'u2', user: MOCK_USERS[1],
    type: 'note', title: 'Заметка',
    description: 'Клиент запросил демо-доступ. Готова начать в Q3.',
    completed: true, priority: 'low', createdAt: '2024-06-19T14:00:00Z',
  },
];

export const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: 'msg1', contactId: 'c1', channel: 'telegram', direction: 'inbound',
    text: 'Добрый день! Хотел уточнить по нашей встрече на следующей неделе.',
    timestamp: '2024-06-20T12:00:00Z', read: true, aiSentiment: 'positive',
    aiTags: ['встреча', 'уточнение'],
  },
  {
    id: 'msg2', contactId: 'c1', channel: 'telegram', direction: 'outbound',
    text: 'Добрый день, Сергей! Встреча подтверждена на 26 июня в 11:00. Пришлём ссылку на Zoom.',
    timestamp: '2024-06-20T12:15:00Z', read: true,
  },
  {
    id: 'msg3', contactId: 'c4', channel: 'email', direction: 'inbound',
    text: 'Нас интересует интеграция с 1С. Можете выслать техническую документацию?',
    subject: 'Запрос на интеграцию 1С', timestamp: '2024-06-19T10:00:00Z', read: true,
    aiSentiment: 'neutral', aiTags: ['интеграция 1С', 'документация'],
  },
  {
    id: 'msg4', contactId: 'c4', channel: 'email', direction: 'outbound',
    text: 'Татьяна Владимировна, высылаем документацию по интеграции с 1С. Наш технический специалист готов ответить на вопросы.',
    subject: 'Re: Запрос на интеграцию 1С', timestamp: '2024-06-19T11:30:00Z', read: true,
  },
  {
    id: 'msg5', contactId: 'c6', channel: 'whatsapp', direction: 'inbound',
    text: 'Когда можем организовать демо-презентацию? Наш директор хочет присутствовать.',
    timestamp: '2024-06-19T15:00:00Z', read: false, aiSentiment: 'positive',
    aiTags: ['демо', 'встреча'],
  },
  {
    id: 'msg6', contactId: 'c3', channel: 'telegram', direction: 'inbound',
    text: 'Есть вопросы по тарификации. Можно поговорить завтра?',
    timestamp: '2024-06-18T16:00:00Z', read: false, aiSentiment: 'neutral',
  },
];

export const MOCK_DASHBOARD_STATS: DashboardStats = {
  totalContacts: 6,
  totalCalls: 4,
  callsToday: 2,
  avgCallDuration: 237,
  conversionRate: 34,
  activeManagers: 3,
};

export const MOCK_CALLS_BY_DAY: CallsByDay[] = [
  { date: '14 июн', incoming: 8, outgoing: 12, missed: 2 },
  { date: '15 июн', incoming: 11, outgoing: 15, missed: 3 },
  { date: '16 июн', incoming: 6, outgoing: 10, missed: 1 },
  { date: '17 июн', incoming: 9, outgoing: 13, missed: 2 },
  { date: '18 июн', incoming: 14, outgoing: 18, missed: 4 },
  { date: '19 июн', incoming: 10, outgoing: 16, missed: 2 },
  { date: '20 июн', incoming: 7, outgoing: 11, missed: 1 },
];

export const MOCK_MANAGER_STATS: ManagerStats[] = [
  { userId: 'u2', name: 'Мария Петрова',   totalCalls: 42, avgScore: 82, avgDuration: 245, conversionRate: 38, positiveCalls: 34 },
  { userId: 'u3', name: 'Дмитрий Сидоров', totalCalls: 35, avgScore: 71, avgDuration: 198, conversionRate: 29, positiveCalls: 25 },
  { userId: 'u4', name: 'Анна Козлова',    totalCalls: 28, avgScore: 65, avgDuration: 312, conversionRate: 25, positiveCalls: 18 },
];
