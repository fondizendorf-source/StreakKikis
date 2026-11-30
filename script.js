'use strict';

/* =========================================================
   CampusStreak
   Чистый JavaScript + localStorage. Без сервера и сборки.
   ========================================================= */

const STORAGE = {
  profile: 'campusstreak.profile',
  schedule: 'campusstreak.schedule',
  days: 'campusstreak.days',
  homework: 'campusstreak.homework',
  achievements: 'campusstreak.achievements',
  appVisits: 'campusstreak.appVisits',
  visitedScreens: 'campusstreak.visitedScreens',
  exportCount: 'campusstreak.exportCount'
};

const AVATARS = ['🎓', '🦊', '🐼', '🚀', '🌙', '🐸', '🔥', '🧠', '🦉', '🍀'];

const WEEKDAYS_FULL = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
  'Воскресенье'
];

const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря'
];

const MONTHS_SHORT = [
  'янв.',
  'февр.',
  'мар.',
  'апр.',
  'мая',
  'июн.',
  'июл.',
  'авг.',
  'сент.',
  'окт.',
  'нояб.',
  'дек.'
];

const PRIORITIES = {
  high: { label: 'Высокий', short: 'Высокий' },
  medium: { label: 'Средний', short: 'Средний' },
  low: { label: 'Низкий', short: 'Низкий' }
};

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

const ACHIEVEMENTS = [
  {
    id: 'first-class',
    icon: '🎒',
    name: 'Первая пара',
    condition: 'Отметить первую пару.'
  },
  {
    id: 'perfect-week',
    icon: '📅',
    name: 'Идеальная неделя',
    condition: '7 дней подряд без пропусков.'
  },
  {
    id: 'streak-5',
    icon: '🔥',
    name: 'Стрик 5',
    condition: '5 дней подряд без пропусков.'
  },
  {
    id: 'streak-10',
    icon: '⚡',
    name: 'Стрик 10',
    condition: '10 дней подряд без пропусков.'
  },
  {
    id: 'no-skip-10',
    icon: '🛡️',
    name: 'Без прогулов 10 пар',
    condition: '10 отмеченных пар подряд без пропуска.'
  },
  {
    id: 'early-bird',
    icon: '🌅',
    name: 'Ранняя пташка',
    condition: 'Отметить пару «Был» до 9:00.'
  },
  {
    id: 'polyglot-week',
    icon: '🧠',
    name: 'Полиглот недели',
    condition: 'Посетить 5 разных предметов за неделю.'
  },
  {
    id: 'comeback',
    icon: '🔄',
    name: 'Возвращение',
    condition: 'Отметить посещение после пропуска.'
  },
  {
    id: 'homework-first',
    icon: '✅',
    name: 'Домашка закрыта',
    condition: 'Выполнить первое задание.'
  },
  {
    id: 'deadline-killer',
    icon: '🎯',
    name: 'Дедлайн-киллер',
    condition: 'Выполнить 5 заданий.'
  },
  {
    id: 'on-time',
    icon: '⏰',
    name: 'Всё вовремя',
    condition: 'Выполнить задание минимум за день до дедлайна.'
  },
  {
    id: 'clean-list',
    icon: '🧹',
    name: 'Чистый список',
    condition: '0 активных заданий при наличии выполненных.'
  },
  {
    id: 'streak-3',
    icon: '🌱',
    name: 'Три в ряд',
    condition: '3 дня подряд без пропусков.'
  },
  {
    id: 'streak-20',
    icon: '🌟',
    name: 'Двадцать дней в ритме',
    condition: '20 дней подряд без пропусков.'
  },
  {
    id: 'streak-30',
    icon: '🏆',
    name: 'Месяц в ритме',
    condition: '30 дней подряд без пропусков.'
  },
  {
    id: 'attendance-5',
    icon: '👣',
    name: 'Первые пять',
    condition: 'Посетить 5 пар.'
  },
  {
    id: 'attendance-25',
    icon: '🎖️',
    name: '25 посещений',
    condition: 'Посетить 25 пар.'
  },
  {
    id: 'attendance-50',
    icon: '🥇',
    name: 'Полсотни пар',
    condition: 'Посетить 50 пар.'
  },
  {
    id: 'week-five-days',
    icon: '🗓️',
    name: 'Неделя на ходу',
    condition: 'Посетить пары в 5 разных дней одной недели.'
  },
  {
    id: 'week-10-sessions',
    icon: '🚀',
    name: 'Учебный марафон',
    condition: 'Посетить 10 пар за одну неделю.'
  },
  {
    id: 'subject-10',
    icon: '🔎',
    name: 'Любознательный',
    condition: 'Посетить занятия по 10 разным предметам.'
  },
  {
    id: 'early-bird-3',
    icon: '🌄',
    name: 'Три ранних старта',
    condition: 'Трижды отметить посещение до 9:00.'
  },
  {
    id: 'homework-3',
    icon: '✍️',
    name: 'Маленькая победа',
    condition: 'Выполнить 3 домашних задания.'
  },
  {
    id: 'homework-10',
    icon: '📚',
    name: 'Серия выполненных',
    condition: 'Выполнить 10 домашних заданий.'
  },
  {
    id: 'homework-20',
    icon: '🧑‍🎓',
    name: 'Мастер заданий',
    condition: 'Выполнить 20 домашних заданий.'
  },
  {
    id: 'planner-5',
    icon: '📝',
    name: 'Планировщик',
    condition: 'Добавить в список 5 домашних заданий.'
  },
  {
    id: 'perfect-day',
    icon: '☀️',
    name: 'День без пропусков',
    condition: 'Отметить «Был» у всех пар одного дня (минимум 3 пары).'
  },
  {
    id: 'study-balance',
    icon: '⚖️',
    name: 'Баланс в порядке',
    condition: 'Посетить 10 пар и выполнить 3 домашних задания.'
  },
  {
    id: 'diary-opened',
    icon: '📖',
    name: 'Спасибо, что открыл дневник',
    condition: 'Открыть CampusStreak хотя бы один раз.'
  },
  {
    id: 'diary-visits-5',
    icon: '👀',
    name: 'Ты опять?',
    condition: 'Открыть CampusStreak 5 раз.'
  },
  {
    id: 'diary-visits-20',
    icon: '🏠',
    name: 'Уже как дома',
    condition: 'Заглянуть в CampusStreak 20 раз.'
  },
  {
    id: 'schedule-peek',
    icon: '🗓️',
    name: 'Я только посмотреть расписание',
    condition: 'Открыть раздел «Расписание».'
  },
  {
    id: 'stats-curiosity',
    icon: '🧐',
    name: 'А что там в статистике?',
    condition: 'Заглянуть в раздел «Статистика».'
  },
  {
    id: 'achievement-tourist',
    icon: '🏅',
    name: 'Пришёл за ачивками',
    condition: 'Открыть раздел «Достижения».'
  },
  {
    id: 'all-tabs-tour',
    icon: '🧭',
    name: 'Обошёл весь дневник',
    condition: 'Заглянуть во все 6 основных разделов приложения.'
  },
  {
    id: 'backup-plan',
    icon: '🧯',
    name: 'На всякий пожарный',
    condition: 'Скачать резервную копию JSON.'
  },
  {
    id: 'first-miss',
    icon: '🫂',
    name: 'Тварь ли я дрожащая, или право имею?',
    condition: 'Отметить первый пропуск. Такое бывает — не нужно себя за это ругать.'
  },
  {
    id: 'missed-3',
    icon: '🧩',
    name: 'План слегка поменялся',
    condition: 'Отметить 3 пропуска. У этого маршрута всё ещё есть продолжение.'
  },
  {
    id: 'comeback-3',
    icon: '🎮',
    name: 'Возвращение в игру',
    condition: 'После пропуска посетить 3 пары подряд. Вот это камбэк!'
  }
];

const SCREEN_META = {
  today: { eyebrow: 'Мой день', title: 'Сегодня' },
  schedule: { eyebrow: 'Учёба', title: 'Расписание' },
  homework: { eyebrow: 'Задания', title: 'Домашка' },
  stats: { eyebrow: 'Прогресс', title: 'Статистика' },
  achievements: { eyebrow: 'Коллекция', title: 'Достижения' },
  profile: { eyebrow: 'Настройки', title: 'Профиль' }
};

const DEFAULT_PROFILE = { nick: 'Студент', avatar: '🎓' };

let profile = { ...DEFAULT_PROFILE };
let schedule = [];
let days = {};
let homework = [];
let achievements = [];
let appVisits = 0;
let visitedScreens = [];
let exportCount = 0;

let activeScreen = 'today';
let homeworkFilter = 'all';
let expandedNotes = new Set();
let storageWarned = false;
let lastKnownDay = '';

/* ---------- маленькие помощники ---------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return map[character];
  });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function uid(prefix) {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${random}`;
}

function plural(number, one, few, many) {
  const abs = Math.abs(Number(number));
  const mod100 = abs % 100;
  const mod10 = abs % 10;

  if (mod100 >= 11 && mod100 <= 14) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

function capitalize(text) {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function cleanText(value, maxLength = 300) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function cleanMultiline(value, maxLength = 600) {
  return String(value ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').slice(0, maxLength);
}

function cleanTime(value) {
  if (typeof value !== 'string') return '';
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '';
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return '';
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function isValidIsoDate(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/* ---------- даты ---------- */

function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

function todayKey() {
  return dateKey(new Date());
}

function parseDateKey(key) {
  if (!isDateKey(key)) return new Date();
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  next.setHours(12, 0, 0, 0);
  return next;
}

function mondayIndex(date = new Date()) {
  return (date.getDay() + 6) % 7;
}

function startOfCurrentWeek() {
  const monday = addDays(new Date(), -mondayIndex());
  monday.setHours(12, 0, 0, 0);
  return monday;
}

function currentWeekKeys() {
  const monday = startOfCurrentWeek();
  return Array.from({ length: 7 }, (_, index) => dateKey(addDays(monday, index)));
}

function calendarDiff(fromKey, toKey) {
  if (!isDateKey(fromKey) || !isDateKey(toKey)) return 0;
  const [fromYear, fromMonth, fromDay] = fromKey.split('-').map(Number);
  const [toYear, toMonth, toDay] = toKey.split('-').map(Number);
  const fromUtc = Date.UTC(fromYear, fromMonth - 1, fromDay);
  const toUtc = Date.UTC(toYear, toMonth - 1, toDay);
  return Math.round((toUtc - fromUtc) / 86400000);
}

function formatLongDate(date = new Date()) {
  return capitalize(
    `${WEEKDAYS_FULL[mondayIndex(date)].toLowerCase()}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`
  );
}

function formatShortDate(key) {
  if (!isDateKey(key)) return '';
  const date = parseDateKey(key);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

function formatNumericDate(date = new Date()) {
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function weekdayFromDate(date) {
  return mondayIndex(date);
}

function lessonTimeToMinutes(value) {
  const time = cleanTime(value);
  if (!time) return 24 * 60 + 1;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function compareLessons(a, b) {
  if (a.collegeScheduleId && b.collegeScheduleId) {
    return (
      Number(a.lessonNumber || 0) - Number(b.lessonNumber || 0) ||
      String(a.title || a.subject || '').localeCompare(String(b.title || b.subject || ''), 'ru')
    );
  }

  return (
    lessonTimeToMinutes(a.time) - lessonTimeToMinutes(b.time) ||
    String(a.title || a.subject || '').localeCompare(String(b.title || b.subject || ''), 'ru')
  );
}

/* ---------- localStorage ---------- */

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function warnStorageOnce() {
  if (storageWarned) return;
  storageWarned = true;
  showToast({
    icon: '⚠️',
    type: 'error',
    title: 'Браузер не сохраняет данные',
    text: 'Проверь настройки приватности. Пока изменения живут только на экране.'
  });
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    warnStorageOnce();
    return false;
  }
}

function saveProfile() {
  writeStorage(STORAGE.profile, profile);
}

function saveSchedule() {
  writeStorage(STORAGE.schedule, schedule);
}

function saveDays() {
  writeStorage(STORAGE.days, days);
}

function saveHomework() {
  writeStorage(STORAGE.homework, homework);
}

function saveAchievements() {
  writeStorage(STORAGE.achievements, achievements);
}

function saveEngagementStats() {
  writeStorage(STORAGE.appVisits, appVisits);
  writeStorage(STORAGE.visitedScreens, visitedScreens);
  writeStorage(STORAGE.exportCount, exportCount);
}

function normalizeVisitedScreens(raw) {
  if (!Array.isArray(raw)) return [];
  return Array.from(new Set(raw.filter((screen) => typeof screen === 'string' && SCREEN_META[screen])));
}

function recordScreenVisit(screen, announce = true) {
  if (!SCREEN_META[screen] || visitedScreens.includes(screen)) return;
  visitedScreens.push(screen);
  saveEngagementStats();
  if (announce) evaluateAchievements(true);
}

function saveAll() {
  saveProfile();
  saveSchedule();
  saveDays();
  saveHomework();
  saveAchievements();
  saveEngagementStats();
}

/* ---------- нормализация данных ---------- */

function normalizeId(value, prefix, used) {
  let id = typeof value === 'string' ? value.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) : '';
  if (!id) id = uid(prefix);
  while (used.has(id)) id = uid(prefix);
  used.add(id);
  return id;
}

function normalizeProfile(raw) {
  const nickSource = raw && typeof raw === 'object' && typeof raw.nick === 'string'
    ? raw.nick.trim().slice(0, 24)
    : '';
  const avatarSource = raw && typeof raw === 'object' && typeof raw.avatar === 'string'
    ? raw.avatar
    : '';
  return {
    nick: nickSource || DEFAULT_PROFILE.nick,
    avatar: AVATARS.includes(avatarSource) ? avatarSource : DEFAULT_PROFILE.avatar
  };
}

function normalizeSchedule(raw) {
  if (!Array.isArray(raw)) return [];
  const used = new Set();

  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const subject = cleanText(item.subject || item.title, 60);
      const dayOfWeek = Number(item.dayOfWeek);
      const time = cleanTime(item.time);

      if (!subject || !time || !Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
        return null;
      }

      return {
        id: normalizeId(item.id, 'schedule', used),
        subject,
        dayOfWeek,
        time,
        room: cleanText(item.room, 24)
      };
    })
    .filter(Boolean);
}

function normalizeDays(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const normalized = {};

  Object.entries(raw).forEach(([key, entries]) => {
    if (!isDateKey(key) || !Array.isArray(entries)) return;
    const used = new Set();
    const cleanEntries = entries
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return null;
        const title = cleanText(entry.title || entry.subject, 80);
        if (!title) return null;

        const attended = entry.attended === true
          ? true
          : entry.attended === false
            ? false
            : null;
        const markedAt = attended !== null && isValidIsoDate(entry.markedAt)
          ? new Date(entry.markedAt).toISOString()
          : null;
        const collegeScheduleId = typeof entry.collegeScheduleId === 'string'
          ? entry.collegeScheduleId.slice(0, 140)
          : '';
        const custom = entry.custom === true || (!entry.scheduleId && !collegeScheduleId);
        const lessonNumber = Number(entry.lessonNumber);

        return {
          id: normalizeId(entry.id, 'lesson', used),
          scheduleId: custom || !entry.scheduleId ? null : String(entry.scheduleId).slice(0, 120),
          collegeScheduleId: collegeScheduleId || null,
          lessonNumber: Number.isInteger(lessonNumber) && lessonNumber > 0 ? lessonNumber : null,
          teacher: cleanText(entry.teacher, 100),
          group: cleanText(entry.group, 40),
          journalUrl: typeof entry.journalUrl === 'string' && /^https?:\/\//i.test(entry.journalUrl)
            ? entry.journalUrl.slice(0, 500)
            : '',
          title,
          time: cleanTime(entry.time),
          room: cleanText(entry.room, 24),
          attended,
          markedAt,
          note: cleanMultiline(entry.note, 600),
          custom
        };
      })
      .filter(Boolean);

    if (cleanEntries.length) {
      normalized[key] = cleanEntries.sort(compareLessons);
    }
  });

  return normalized;
}

function normalizeHomework(raw) {
  if (!Array.isArray(raw)) return [];
  const used = new Set();

  return raw
    .map((task) => {
      if (!task || typeof task !== 'object') return null;
      const text = cleanText(task.text, 300);
      const deadline = isDateKey(task.deadline) ? task.deadline : '';
      if (!text || !deadline) return null;

      const priority = ['low', 'medium', 'high'].includes(task.priority)
        ? task.priority
        : 'medium';
      const done = task.done === true;
      const doneAt = done && isValidIsoDate(task.doneAt)
        ? new Date(task.doneAt).toISOString()
        : null;

      return {
        id: normalizeId(task.id, 'homework', used),
        subject: cleanText(task.subject, 60) || 'Без предмета',
        text,
        deadline,
        priority,
        done,
        doneAt
      };
    })
    .filter(Boolean);
}

function normalizeAchievements(raw) {
  if (!Array.isArray(raw)) return [];
  const known = new Set(ACHIEVEMENTS.map((achievement) => achievement.id));
  return Array.from(new Set(raw.filter((id) => typeof id === 'string' && known.has(id))));
}

function loadState() {
  profile = normalizeProfile(readStorage(STORAGE.profile, DEFAULT_PROFILE));
  schedule = normalizeSchedule(readStorage(STORAGE.schedule, []));
  days = normalizeDays(readStorage(STORAGE.days, {}));
  homework = normalizeHomework(readStorage(STORAGE.homework, []));
  achievements = normalizeAchievements(readStorage(STORAGE.achievements, []));
  const storedVisits = readStorage(STORAGE.appVisits, 0);
  appVisits = Number.isSafeInteger(storedVisits) && storedVisits >= 0 ? storedVisits : 0;
  visitedScreens = normalizeVisitedScreens(readStorage(STORAGE.visitedScreens, []));
  const storedExports = readStorage(STORAGE.exportCount, 0);
  exportCount = Number.isSafeInteger(storedExports) && storedExports >= 0 ? storedExports : 0;
  lastKnownDay = todayKey();
}

/* ---------- сборка сегодняшнего дня ---------- */

function syncTodaySessions() {
  const key = todayKey();
  const existing = Array.isArray(days[key]) ? days[key] : [];
  const customEntries = existing.filter((entry) => !entry.scheduleId);
  const scheduleForToday = schedule.filter((item) => item.dayOfWeek === mondayIndex());
  let changed = false;

  const regularEntries = scheduleForToday.map((item) => {
    const previous = existing.find((entry) => entry.scheduleId === item.id);

    if (!previous) changed = true;

    if (
      previous &&
      (
        previous.title !== item.subject ||
        previous.time !== item.time ||
        (previous.room || '') !== (item.room || '')
      )
    ) {
      changed = true;
    }

    return {
      id: previous ? previous.id : uid('lesson'),
      scheduleId: item.id,
      title: item.subject,
      time: item.time,
      room: item.room || '',
      attended: previous ? previous.attended : null,
      markedAt: previous ? previous.markedAt : null,
      note: previous ? previous.note : '',
      custom: false
    };
  });

  const previousRegularIds = new Set(
    existing.filter((entry) => entry.scheduleId).map((entry) => entry.scheduleId)
  );

  if (
    previousRegularIds.size !== regularEntries.length ||
    regularEntries.some((entry) => !previousRegularIds.has(entry.scheduleId))
  ) {
    changed = true;
  }

  if (!changed) return existing;

  const next = [...regularEntries, ...customEntries].sort(compareLessons);

  if (next.length) {
    days[key] = next;
  } else {
    delete days[key];
  }

  saveDays();
  return next;
}

/* ---------- статистика и расчёты ---------- */

function attendanceForKeys(keys) {
  let attended = 0;
  let missed = 0;
  let total = 0;

  keys.forEach((key) => {
    const entries = Array.isArray(days[key]) ? days[key] : [];
    entries.forEach((entry) => {
      if (entry.attended === true) {
        attended += 1;
        total += 1;
      } else if (entry.attended === false) {
        missed += 1;
        total += 1;
      }
    });
  });

  return {
    attended,
    missed,
    total,
    percent: total ? Math.round((attended / total) * 100) : 0
  };
}

function allAttendanceStats() {
  return attendanceForKeys(Object.keys(days));
}

function weekAttendanceStats() {
  return attendanceForKeys(currentWeekKeys());
}

function homeworkStats() {
  const total = homework.length;
  const done = homework.filter((task) => task.done).length;
  return {
    total,
    done,
    active: total - done,
    percent: total ? Math.round((done / total) * 100) : 0
  };
}

function calculateStreak() {
  const markedDates = Object.keys(days)
    .filter((key) => Array.isArray(days[key]) && days[key].some((entry) => entry.attended !== null))
    .sort();

  if (!markedDates.length || markedDates[0] > todayKey()) return 0;

  let streak = 0;
  let cursor = addDays(new Date(), 0);
  let guard = 0;

  while (dateKey(cursor) >= markedDates[0] && guard < 3700) {
    const key = dateKey(cursor);
    const marked = (Array.isArray(days[key]) ? days[key] : [])
      .filter((entry) => entry.attended !== null);

    if (marked.length) {
      if (marked.some((entry) => entry.attended === false)) break;
      if (marked.some((entry) => entry.attended === true)) streak += 1;
    }

    cursor = addDays(cursor, -1);
    guard += 1;
  }

  return streak;
}

function collectMarkedSessions() {
  const sessions = [];

  Object.entries(days).forEach(([key, entries]) => {
    if (!Array.isArray(entries)) return;
    entries.forEach((entry) => {
      if (entry.attended === true || entry.attended === false) {
        sessions.push({
          ...entry,
          dateKey: key
        });
      }
    });
  });

  return sessions.sort((a, b) => {
    return (
      a.dateKey.localeCompare(b.dateKey) ||
      lessonTimeToMinutes(a.time) - lessonTimeToMinutes(b.time) ||
      String(a.markedAt || '').localeCompare(String(b.markedAt || ''))
    );
  });
}

function currentAttendanceRun(markedSessions) {
  let run = 0;
  markedSessions.forEach((entry) => {
    run = entry.attended === true ? run + 1 : 0;
  });
  return run;
}

function attendanceRecoveryRun(markedSessions) {
  let sawMiss = false;
  let run = 0;

  markedSessions.forEach((entry) => {
    if (entry.attended === false) {
      sawMiss = true;
      run = 0;
    } else if (entry.attended === true && sawMiss) {
      run += 1;
    }
  });

  return run;
}

function attendedAfterMiss(markedSessions) {
  const ordered = [...markedSessions].sort((a, b) => {
    const aTime = a.markedAt ? Date.parse(a.markedAt) : 0;
    const bTime = b.markedAt ? Date.parse(b.markedAt) : 0;
    return aTime - bTime || a.dateKey.localeCompare(b.dateKey);
  });

  let hasMiss = false;
  for (const entry of ordered) {
    if (entry.attended === false) {
      hasMiss = true;
    } else if (entry.attended === true && hasMiss) {
      return true;
    }
  }
  return false;
}

function overallProgress() {
  const attendance = allAttendanceStats().percent;
  const hw = homeworkStats().percent;
  const badges = Math.round((achievements.length / ACHIEVEMENTS.length) * 100);
  return Math.round((attendance + hw + badges) / 3);
}

function getAchievementContext() {
  const markedSessions = collectMarkedSessions();
  const attendedSessions = markedSessions.filter((entry) => entry.attended === true);
  const hw = homeworkStats();
  const weekKeySet = new Set(currentWeekKeys());
  const weekSubjects = new Set(
    attendedSessions
      .filter((entry) => weekKeySet.has(entry.dateKey))
      .map((entry) => entry.title.trim().toLowerCase())
  );
  const onTimeCompletion = homework.some((task) => {
    if (!task.done || !task.doneAt || !isDateKey(task.deadline)) return false;
    const completedKey = dateKey(new Date(task.doneAt));
    return calendarDiff(completedKey, task.deadline) >= 1;
  });
  const weekAttendedSessions = attendedSessions.filter((entry) => weekKeySet.has(entry.dateKey));
  const weekAttendanceDays = new Set(weekAttendedSessions.map((entry) => entry.dateKey)).size;
  const uniqueSubjects = new Set(
    attendedSessions.map((entry) => String(entry.title || '').trim().toLowerCase()).filter(Boolean)
  );
  const earlyBirdCount = attendedSessions.filter((entry) => {
    if (!entry.markedAt) return false;
    const markedDate = new Date(entry.markedAt);
    return !Number.isNaN(markedDate.getTime()) && markedDate.getHours() < 9;
  }).length;
  const sessionsByDay = new Map();
  markedSessions.forEach((entry) => {
    if (!sessionsByDay.has(entry.dateKey)) sessionsByDay.set(entry.dateKey, []);
    sessionsByDay.get(entry.dateKey).push(entry);
  });
  const hasPerfectDay = Array.from(sessionsByDay.values()).some((sessions) =>
    sessions.length >= 3 && sessions.every((entry) => entry.attended === true)
  );

  return {
    markedSessions,
    attendedSessions,
    hasAnyMark: markedSessions.length > 0,
    streak: calculateStreak(),
    currentRun: currentAttendanceRun(markedSessions),
    missedCount: markedSessions.filter((entry) => entry.attended === false).length,
    recoveryRun: attendanceRecoveryRun(markedSessions),
    weekSubjects,
    returnedAfterMiss: attendedAfterMiss(markedSessions),
    doneCount: hw.done,
    activeCount: hw.active,
    totalHomework: hw.total,
    onTimeCompletion,
    attendedCount: attendedSessions.length,
    weekAttendedCount: weekAttendedSessions.length,
    weekAttendanceDays,
    uniqueSubjectCount: uniqueSubjects.size,
    earlyBirdCount,
    hasPerfectDay,
    appVisits,
    exportCount,
    visitedScreens: new Set(visitedScreens),
    allScreensVisited: Object.keys(SCREEN_META).every((screen) => visitedScreens.includes(screen))
  };
}

function achievementIsMet(id, context) {
  switch (id) {
    case 'first-class':
      return context.hasAnyMark;
    case 'perfect-week':
      return context.streak >= 7;
    case 'streak-5':
      return context.streak >= 5;
    case 'streak-10':
      return context.streak >= 10;
    case 'no-skip-10':
      return context.currentRun >= 10;
    case 'early-bird':
      return context.attendedSessions.some((entry) => {
        if (!entry.markedAt) return false;
        const markedDate = new Date(entry.markedAt);
        return markedDate.getHours() < 9;
      });
    case 'polyglot-week':
      return context.weekSubjects.size >= 5;
    case 'comeback':
      return context.returnedAfterMiss;
    case 'first-miss':
      return context.missedCount >= 1;
    case 'missed-3':
      return context.missedCount >= 3;
    case 'comeback-3':
      return context.recoveryRun >= 3;
    case 'homework-first':
      return context.doneCount >= 1;
    case 'deadline-killer':
      return context.doneCount >= 5;
    case 'on-time':
      return context.onTimeCompletion;
    case 'clean-list':
      return context.totalHomework > 0 && context.doneCount > 0 && context.activeCount === 0;
    case 'streak-3':
      return context.streak >= 3;
    case 'streak-20':
      return context.streak >= 20;
    case 'streak-30':
      return context.streak >= 30;
    case 'attendance-5':
      return context.attendedCount >= 5;
    case 'attendance-25':
      return context.attendedCount >= 25;
    case 'attendance-50':
      return context.attendedCount >= 50;
    case 'week-five-days':
      return context.weekAttendanceDays >= 5;
    case 'week-10-sessions':
      return context.weekAttendedCount >= 10;
    case 'subject-10':
      return context.uniqueSubjectCount >= 10;
    case 'early-bird-3':
      return context.earlyBirdCount >= 3;
    case 'homework-3':
      return context.doneCount >= 3;
    case 'homework-10':
      return context.doneCount >= 10;
    case 'homework-20':
      return context.doneCount >= 20;
    case 'planner-5':
      return context.totalHomework >= 5;
    case 'perfect-day':
      return context.hasPerfectDay;
    case 'study-balance':
      return context.attendedCount >= 10 && context.doneCount >= 3;
    case 'diary-opened':
      return context.appVisits >= 1;
    case 'diary-visits-5':
      return context.appVisits >= 5;
    case 'diary-visits-20':
      return context.appVisits >= 20;
    case 'schedule-peek':
      return context.visitedScreens.has('schedule');
    case 'stats-curiosity':
      return context.visitedScreens.has('stats');
    case 'achievement-tourist':
      return context.visitedScreens.has('achievements');
    case 'all-tabs-tour':
      return context.allScreensVisited;
    case 'backup-plan':
      return context.exportCount >= 1;
    default:
      return false;
  }
}

function evaluateAchievements(announce = true) {
  const context = getAchievementContext();
  const earned = new Set(achievements);
  const newlyUnlocked = [];

  ACHIEVEMENTS.forEach((achievement) => {
    if (!earned.has(achievement.id) && achievementIsMet(achievement.id, context)) {
      earned.add(achievement.id);
      newlyUnlocked.push(achievement);
    }
  });

  if (!newlyUnlocked.length) return [];

  achievements = ACHIEVEMENTS
    .map((achievement) => achievement.id)
    .filter((id) => earned.has(id));
  saveAchievements();

  if (announce) {
    newlyUnlocked.forEach((achievement, index) => {
      window.setTimeout(() => {
        showToast({
          icon: achievement.icon,
          type: 'achievement',
          title: `Новое достижение: ${achievement.name}`,
          text: achievement.condition
        });
      }, index * 520);
    });
  }

  return newlyUnlocked;
}

/* ---------- уведомления ---------- */

function showToast({ icon = '✨', title = '', text = '', type = 'info', duration = 3900 }) {
  const stack = $('#toastStack');
  if (!stack) return;

  while (stack.children.length >= 3) {
    stack.firstElementChild.remove();
  }

  if (!stack.querySelector('.toast-achievement')) {
    stack.classList.remove('has-achievement');
  }
  if (type === 'achievement') {
    stack.classList.add('has-achievement');
  }

  const visibleDuration = type === 'achievement' ? 9000 : duration;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-icon">${escapeHtml(icon)}</div>
    <div class="toast-copy">
      <strong>${escapeHtml(title)}</strong>
      ${text ? `<p>${escapeHtml(text)}</p>` : ''}
    </div>
  `;

  stack.appendChild(toast);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('is-visible'));
  });

  window.setTimeout(() => {
    toast.classList.remove('is-visible');
    toast.classList.add('is-leaving');
    window.setTimeout(() => {
      toast.remove();
      if (!stack.querySelector('.toast-achievement')) {
        stack.classList.remove('has-achievement');
      }
    }, 260);
  }, visibleDuration);
}

/* ---------- навигация и общие элементы ---------- */

function renderChrome() {
  const topAvatar = $('#topProfileAvatar');
  const topNick = $('#topProfileNick');

  if (topAvatar) topAvatar.textContent = profile.avatar;
  if (topNick) topNick.textContent = profile.nick;

  $$('.nav-link, .bottom-nav-link').forEach((button) => {
    const isCurrent = button.dataset.screen === activeScreen;
    button.classList.toggle('is-active', isCurrent);

    if (isCurrent) {
      button.setAttribute('aria-current', 'page');
    } else {
      button.removeAttribute('aria-current');
    }
  });
}

function switchScreen(screen, options = {}) {
  if (!SCREEN_META[screen]) return;
  recordScreenVisit(screen);
  activeScreen = screen;

  $$('[data-screen-panel]').forEach((panel) => {
    const isActive = panel.dataset.screenPanel === screen;
    panel.classList.toggle('is-active', isActive);
    panel.hidden = !isActive;
  });

  const meta = SCREEN_META[screen];
  const pageEyebrow = $('#pageEyebrow');
  const pageTitle = $('#pageTitle');
  if (pageEyebrow) pageEyebrow.textContent = meta.eyebrow;
  if (pageTitle) pageTitle.textContent = meta.title;
  document.title = `CampusStreak — ${meta.title}`;

  renderChrome();

  if (screen === 'today') renderToday();
  if (screen === 'schedule') renderSchedule();
  if (screen === 'homework') renderHomework();
  if (screen === 'stats') renderStats();
  if (screen === 'achievements') renderAchievements();
  if (screen === 'profile') renderProfile();

  if (options.scroll !== false) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/* ---------- сегодня ---------- */

function renderDeadlineBanner() {
  const activeTasks = homework
    .filter((task) => !task.done)
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  if (!activeTasks.length) {
    return `
      <div class="deadline-banner is-clear">
        <span class="deadline-icon"><svg class="icon"><use href="#i-check"></use></svg></span>
        <span class="deadline-copy">
          <span class="deadline-kicker">Ближайший дедлайн</span>
          <span class="deadline-title">Активных дедлайнов нет — можно выдохнуть</span>
        </span>
        <span class="deadline-due">Чисто</span>
      </div>
    `;
  }

  const nearest = activeTasks[0];
  const difference = calendarDiff(todayKey(), nearest.deadline);
  const isOverdue = difference < 0;
  const dueLabel = isOverdue
    ? 'Просрочено'
    : difference === 0
      ? 'Сегодня'
      : difference === 1
        ? 'Завтра'
        : formatShortDate(nearest.deadline);
  const fullTitle = `${nearest.subject}: ${nearest.text}`;

  return `
    <button class="deadline-banner${isOverdue ? ' is-overdue' : ''}" type="button" data-screen="homework" title="${escapeHtml(fullTitle)}">
      <span class="deadline-icon">
        <svg class="icon"><use href="${isOverdue ? '#i-clock' : '#i-spark'}"></use></svg>
      </span>
      <span class="deadline-copy">
        <span class="deadline-kicker">${isOverdue ? 'Просроченный дедлайн' : 'Ближайший дедлайн'}</span>
        <span class="deadline-title"><strong>${escapeHtml(nearest.subject)}</strong> · ${escapeHtml(nearest.text)}</span>
      </span>
      <span class="deadline-due">${escapeHtml(dueLabel)}</span>
      <svg class="icon deadline-arrow"><use href="#i-arrow"></use></svg>
    </button>
  `;
}

function renderStreakDots() {
  const keys = currentWeekKeys();
  const nowKey = todayKey();

  return keys
    .map((key, index) => {
      const marked = (Array.isArray(days[key]) ? days[key] : [])
        .filter((entry) => entry.attended !== null);
      let statusClass = '';

      if (marked.some((entry) => entry.attended === false)) {
        statusClass = ' is-absent';
      } else if (marked.some((entry) => entry.attended === true)) {
        statusClass = ' is-present';
      }

      const classes = [
        'streak-dot',
        statusClass.trim(),
        key === nowKey ? 'is-today' : ''
      ].filter(Boolean).join(' ');

      const statusText = marked.length
        ? `${marked.filter((entry) => entry.attended === true).length} из ${marked.length} отмечено`
        : 'без отметок';
      const title = `${WEEKDAYS_SHORT[index]}, ${formatShortDate(key)}: ${statusText}`;

      return `<span class="${classes}" title="${escapeHtml(title)}"></span>`;
    })
    .join('');
}

function renderToday() {
  const dateLabel = $('#todayDateLabel');
  const heroNick = $('#heroNick');
  const streakNode = $('#todayStreak');
  const streakWord = $('#todayStreakWord');
  const streakDots = $('#streakWeekDots');
  const todayCount = $('#todayCount');
  const list = $('#todayList');
  const banner = $('#deadlineBanner');

  if (!dateLabel || !list) return;

  const todayItems = syncTodaySessions();
  const streak = calculateStreak();
  const weekStats = weekAttendanceStats();
  const hw = homeworkStats();
  const overdue = homework.filter((task) => !task.done && task.deadline < todayKey()).length;

  dateLabel.textContent = formatLongDate(new Date());
  if (heroNick) heroNick.textContent = profile.nick;
  if (streakNode) streakNode.textContent = String(streak);
  if (streakWord) streakWord.textContent = plural(streak, 'день', 'дня', 'дней');
  if (streakDots) streakDots.innerHTML = renderStreakDots();

  const weekAttendanceNode = $('#quickWeekAttendance');
  const weekCaption = $('#quickWeekCaption');
  const homeworkNode = $('#quickHomework');
  const homeworkCaption = $('#quickHomeworkCaption');
  const activeNode = $('#quickActiveDeadlines');
  const activeCaption = $('#quickActiveCaption');

  if (weekAttendanceNode) weekAttendanceNode.textContent = `${weekStats.percent}%`;
  if (weekCaption) {
    weekCaption.textContent = weekStats.total
      ? `${weekStats.attended} из ${weekStats.total} ${plural(weekStats.total, 'пары', 'пар', 'пар')}`
      : 'на этой неделе';
  }
  if (homeworkNode) homeworkNode.textContent = `${hw.percent}%`;
  if (homeworkCaption) {
    homeworkCaption.textContent = hw.total
      ? `${hw.done} из ${hw.total} ${plural(hw.total, 'задания', 'заданий', 'заданий')}`
      : 'всего заданий: 0';
  }
  if (activeNode) activeNode.textContent = String(hw.active);
  if (activeCaption) {
    activeCaption.textContent = overdue
      ? `${overdue} ${plural(overdue, 'просрочено', 'просрочено', 'просрочено')}`
      : 'всё под контролем';
  }

  if (banner) banner.innerHTML = renderDeadlineBanner();
  if (todayCount) todayCount.textContent = String(todayItems.length);

  if (!todayItems.length) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🌤️</div>
        <h4>Сегодня пар нет</h4>
        <p>Можно добавить разовую пару на сегодня или собрать недельное расписание — и возвращаться отмечать.</p>
        <div class="empty-actions">
          <button class="btn btn-primary" type="button" data-open-oneoff>
            <svg class="icon"><use href="#i-plus"></use></svg>Добавить пару
          </button>
          <button class="btn btn-ghost" type="button" data-screen="schedule">Настроить расписание</button>
        </div>
      </div>
    `;
    return;
  }

  list.innerHTML = todayItems.map((entry) => {
    const statusClass = entry.attended === true
      ? 'is-present'
      : entry.attended === false
        ? 'is-absent'
        : '';
    const statusLabel = entry.attended === true
      ? 'Был'
      : entry.attended === false
        ? 'Не был'
        : 'Не отмечено';
    const statusChipClass = entry.attended === true
      ? 'present'
      : entry.attended === false
        ? 'absent'
        : 'pending';
    const isExpanded = expandedNotes.has(entry.id);
    const noteLabel = entry.note.trim() ? 'Заметка' : 'Добавить заметку';

    return `
      <article class="lesson-card ${statusClass}" data-lesson-id="${escapeHtml(entry.id)}">
        <div class="lesson-time">
          <strong>${escapeHtml(entry.time || '—')}</strong>
          <span>${entry.scheduleId ? 'пара' : 'разово'}</span>
        </div>
        <div class="lesson-content">
          <div class="lesson-title-row">
            <h4>${escapeHtml(entry.title)}</h4>
            <span class="status-chip ${statusChipClass}">${statusLabel}</span>
          </div>
          <div class="lesson-meta">
            ${entry.room ? `
              <span class="meta-item">
                <svg class="icon"><use href="#i-pin"></use></svg>${escapeHtml(entry.room)}
              </span>
            ` : ''}
            <button class="note-trigger${entry.note.trim() ? ' is-filled' : ''}" type="button" data-note-toggle aria-expanded="${isExpanded}">
              <svg class="icon"><use href="#i-note"></use></svg><span>${noteLabel}</span>
            </button>
            ${!entry.scheduleId ? `
              <button class="icon-btn danger" type="button" data-delete-oneoff="${escapeHtml(entry.id)}" aria-label="Удалить разовую пару" title="Удалить разовую пару">
                <svg class="icon"><use href="#i-trash"></use></svg>
              </button>
            ` : ''}
          </div>
        </div>
        <div class="lesson-actions">
          <button class="mark-btn present-btn${entry.attended === true ? ' is-active' : ''}" type="button" data-mark="true" aria-pressed="${entry.attended === true}">
            <svg class="icon"><use href="#i-check"></use></svg>Был
          </button>
          <button class="mark-btn absent-btn${entry.attended === false ? ' is-active' : ''}" type="button" data-mark="false" aria-pressed="${entry.attended === false}">
            <svg class="icon"><use href="#i-close"></use></svg>Не был
          </button>
        </div>
        ${isExpanded ? `
          <div class="note-panel">
            <textarea data-note-input maxlength="600" placeholder="Что задали или что важно запомнить по этой паре…">${escapeHtml(entry.note)}</textarea>
            <span class="note-panel-hint">Сохраняется автоматически в этом браузере</span>
          </div>
        ` : ''}
      </article>
    `;
  }).join('');
}

/* ---------- расписание ---------- */

function renderSchedule() {
  const grid = $('#weekGrid');
  const summary = $('#scheduleSummary');
  if (!grid) return;

  if (summary) {
    summary.textContent = `${schedule.length} ${plural(schedule.length, 'пара', 'пары', 'пар')} в неделю`;
  }

  const monday = startOfCurrentWeek();
  const nowKey = todayKey();

  grid.innerHTML = WEEKDAYS_FULL.map((dayName, dayIndex) => {
    const dayDate = addDays(monday, dayIndex);
    const key = dateKey(dayDate);
    const isToday = key === nowKey;
    const lessons = schedule
      .filter((item) => item.dayOfWeek === dayIndex)
      .sort(compareLessons);

    const lessonMarkup = lessons.length
      ? lessons.map((lesson) => `
        <article class="week-item">
          <time class="week-item-time">
            <svg class="icon"><use href="#i-clock"></use></svg>${escapeHtml(lesson.time)}
          </time>
          <h4>${escapeHtml(lesson.subject)}</h4>
          ${lesson.room ? `
            <p class="week-item-room">
              <svg class="icon"><use href="#i-pin"></use></svg>ауд. ${escapeHtml(lesson.room)}
            </p>
          ` : ''}
          <div class="week-item-actions">
            <button class="icon-btn" type="button" data-edit-schedule="${escapeHtml(lesson.id)}" aria-label="Редактировать пару" title="Редактировать">
              <svg class="icon"><use href="#i-edit"></use></svg>
            </button>
            <button class="icon-btn danger" type="button" data-delete-schedule="${escapeHtml(lesson.id)}" aria-label="Удалить пару" title="Удалить">
              <svg class="icon"><use href="#i-trash"></use></svg>
            </button>
          </div>
        </article>
      `).join('')
      : '<p class="week-empty">Свободно</p>';

    return `
      <section class="week-day${isToday ? ' is-today' : ''}" aria-label="${escapeHtml(dayName)}">
        <header class="week-day-head" title="${escapeHtml(`${dayName}, ${dayDate.getDate()} ${MONTHS_GENITIVE[dayDate.getMonth()]}`)}">
          <span class="week-day-name">${WEEKDAYS_SHORT[dayIndex]}</span>
          <span class="week-day-date">${dayDate.getDate()}</span>
        </header>
        <div class="week-day-lessons">${lessonMarkup}</div>
        <button class="week-add" type="button" data-open-schedule data-day="${dayIndex}" aria-label="Добавить пару на ${escapeHtml(dayName.toLowerCase())}">
          <svg class="icon"><use href="#i-plus"></use></svg>Добавить
        </button>
      </section>
    `;
  }).join('');
}

/* ---------- домашка ---------- */

function deadlineInfo(task) {
  const difference = calendarDiff(todayKey(), task.deadline);

  if (task.done) {
    return { label: 'Выполнено', className: 'is-done', overdue: false };
  }

  if (difference < 0) {
    const days = Math.abs(difference);
    return {
      label: `Просрочено на ${days} ${plural(days, 'день', 'дня', 'дней')}`,
      className: 'is-overdue',
      overdue: true
    };
  }

  if (difference === 0) {
    return { label: 'Сегодня', className: 'is-soon', overdue: false };
  }

  if (difference === 1) {
    return { label: 'Завтра', className: 'is-soon', overdue: false };
  }

  return {
    label: `До ${formatShortDate(task.deadline)}`,
    className: '',
    overdue: false
  };
}

function renderHomework() {
  const list = $('#homeworkList');
  const hint = $('#homeworkHint');
  if (!list) return;

  const hw = homeworkStats();
  const overdue = homework.filter((task) => !task.done && task.deadline < todayKey()).length;
  const counts = {
    all: hw.total,
    active: hw.active,
    done: hw.done
  };

  $$('[data-filter-homework]').forEach((button) => {
    const isActive = button.dataset.filterHomework === homeworkFilter;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-selected', String(isActive));
  });

  $$('[data-count]').forEach((node) => {
    node.textContent = String(counts[node.dataset.count] || 0);
  });

  if (hint) {
    hint.textContent = hw.total
      ? `${hw.active} ${plural(hw.active, 'активное', 'активных', 'активных')} · ${overdue ? `${overdue} ${plural(overdue, 'просрочено', 'просрочено', 'просрочено')}` : `${hw.done} ${plural(hw.done, 'выполнено', 'выполнено', 'выполнено')}`}`
      : 'Все задания под рукой';
  }

  let visible = homework.filter((task) => {
    if (homeworkFilter === 'active') return !task.done;
    if (homeworkFilter === 'done') return task.done;
    return true;
  });

  visible = [...visible].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;

    if (a.done) {
      return String(b.doneAt || '').localeCompare(String(a.doneAt || ''));
    }

    return (
      a.deadline.localeCompare(b.deadline) ||
      PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
      a.subject.localeCompare(b.subject, 'ru')
    );
  });

  if (!visible.length) {
    let icon = '📚';
    let title = 'Пока ни одного задания';
    let text = 'Добавь первое задание, чтобы не держать дедлайны в голове.';
    let buttonLabel = 'Добавить задание';

    if (homeworkFilter === 'active' && hw.total > 0) {
      icon = '🧹';
      title = 'Чистый список';
      text = hw.done > 0
        ? 'Активных заданий нет — всё закрыто. Можно выдохнуть или добавить новое.'
        : 'Активных заданий нет. Добавь задание, когда появится следующее.';
      buttonLabel = 'Добавить задание';
    } else if (homeworkFilter === 'done') {
      icon = '✅';
      title = 'Выполненных пока нет';
      text = 'Отмечай задания галочкой — они появятся в этой вкладке.';
      buttonLabel = 'Добавить задание';
    }

    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${icon}</div>
        <h4>${escapeHtml(title)}</h4>
        <p>${escapeHtml(text)}</p>
        <div class="empty-actions">
          <button class="btn btn-primary" type="button" data-add-homework>
            <svg class="icon"><use href="#i-plus"></use></svg>${buttonLabel}
          </button>
        </div>
      </div>
    `;
    return;
  }

  list.innerHTML = visible.map((task) => {
    const info = deadlineInfo(task);
    const priority = PRIORITIES[task.priority] || PRIORITIES.medium;

    return `
      <article class="task-card priority-${task.priority}${task.done ? ' is-done' : ''}${info.overdue ? ' is-overdue' : ''}">
        <label class="task-check" aria-label="${task.done ? 'Отметить задание невыполненным' : 'Отметить задание выполненным'}">
          <input type="checkbox" data-task-toggle="${escapeHtml(task.id)}"${task.done ? ' checked' : ''}>
          <span class="task-check-box">
            <svg class="icon"><use href="#i-check"></use></svg>
          </span>
        </label>
        <div class="task-body">
          <div class="task-topline">
            <span class="subject-tag">${escapeHtml(task.subject)}</span>
            <span class="priority-tag ${escapeHtml(task.priority)}">${escapeHtml(priority.label)}</span>
            ${info.overdue ? '<span class="overdue-tag">Просрочено</span>' : ''}
          </div>
          <h4>${escapeHtml(task.text)}</h4>
          <div class="task-meta">
            <time datetime="${escapeHtml(task.deadline)}" class="deadline-text ${info.className}">
              <svg class="icon"><use href="#i-clock"></use></svg>${escapeHtml(info.label)}
            </time>
            ${task.done && task.doneAt ? `
              <span>
                <svg class="icon"><use href="#i-check"></use></svg>закрыто ${formatShortDate(dateKey(new Date(task.doneAt)))}
              </span>
            ` : ''}
          </div>
        </div>
        <div class="task-actions">
          <button class="icon-btn" type="button" data-edit-homework="${escapeHtml(task.id)}" aria-label="Редактировать задание" title="Редактировать">
            <svg class="icon"><use href="#i-edit"></use></svg>
          </button>
          <button class="icon-btn danger" type="button" data-delete-homework="${escapeHtml(task.id)}" aria-label="Удалить задание" title="Удалить">
            <svg class="icon"><use href="#i-trash"></use></svg>
          </button>
        </div>
      </article>
    `;
  }).join('');
}

/* ---------- статистика ---------- */

function overallMessage(progress) {
  if (progress >= 85) {
    return {
      title: 'Ты в отличной форме',
      text: 'Посещаемость, домашка и коллекция бейджей на высоте. Продолжай в том же темпе, но не забывай отдыхать.'
    };
  }
  if (progress >= 60) {
    return {
      title: 'Хороший темп',
      text: 'Большая часть пути уже пройдена. Закрой пару хвостов — и общий прогресс заметно подрастёт.'
    };
  }
  if (progress >= 30) {
    return {
      title: 'Движение есть',
      text: 'Главное — не останавливаться. Отмечай пары и закрывай задания по одному: цифры любят регулярность.'
    };
  }
  if (progress > 0) {
    return {
      title: 'Первый шаг сделан',
      text: 'Прогресс уже начал собираться. Добавь расписание и пару заданий, чтобы видеть более полную картину.'
    };
  }
  return {
    title: 'Всё только начинается',
    text: 'Отметь пару и добавь домашку — прогресс начнёт собираться сам. Без давления и идеальности.'
  };
}

function renderStats() {
  if (!$('#statStreak')) return;

  const allStats = allAttendanceStats();
  const weekStats = weekAttendanceStats();
  const hw = homeworkStats();
  const streak = calculateStreak();
  const progress = overallProgress();
  const weekKeys = currentWeekKeys();
  const activeTasks = homework.filter((task) => !task.done);
  const overdue = activeTasks.filter((task) => task.deadline < todayKey()).length;
  const message = overallMessage(progress);

  const statsDate = $('#statsDate');
  if (statsDate) {
    statsDate.textContent = `${formatShortDate(weekKeys[0])} — ${formatShortDate(weekKeys[6])}`;
  }

  const overallValue = $('#overallValue');
  if (overallValue) overallValue.innerHTML = `${progress}<span>%</span>`;
  const overallRing = $('#overallRing');
  if (overallRing) overallRing.style.setProperty('--progress', String(progress));
  const overallTitle = $('#overallMessage');
  if (overallTitle) overallTitle.textContent = message.title;
  const overallDescription = $('#overallDescription');
  if (overallDescription) overallDescription.textContent = message.text;

  const progressAttendanceValue = $('#progressAttendanceValue');
  if (progressAttendanceValue) progressAttendanceValue.textContent = `${allStats.percent}%`;
  const progressAttendanceBar = $('#progressAttendanceBar');
  if (progressAttendanceBar) progressAttendanceBar.style.width = `${allStats.percent}%`;
  const progressHomeworkValue = $('#progressHomeworkValue');
  if (progressHomeworkValue) progressHomeworkValue.textContent = `${hw.percent}%`;
  const progressHomeworkBar = $('#progressHomeworkBar');
  if (progressHomeworkBar) progressHomeworkBar.style.width = `${hw.percent}%`;
  const progressAchievementsValue = $('#progressAchievementsValue');
  if (progressAchievementsValue) progressAchievementsValue.textContent = `${achievements.length}/${ACHIEVEMENTS.length}`;
  const progressAchievementsBar = $('#progressAchievementsBar');
  if (progressAchievementsBar) {
    progressAchievementsBar.style.width = `${Math.round((achievements.length / ACHIEVEMENTS.length) * 100)}%`;
  }

  const statStreak = $('#statStreak');
  if (statStreak) statStreak.textContent = String(streak);
  const statStreakCaption = $('#statStreakCaption');
  if (statStreakCaption) {
    statStreakCaption.textContent = `${plural(streak, 'день', 'дня', 'дней')} подряд`;
  }

  const statAttendanceWeek = $('#statAttendanceWeek');
  if (statAttendanceWeek) statAttendanceWeek.textContent = `${weekStats.percent}%`;
  const statAttendanceWeekCaption = $('#statAttendanceWeekCaption');
  if (statAttendanceWeekCaption) {
    statAttendanceWeekCaption.textContent = `${weekStats.attended} из ${weekStats.total} ${plural(weekStats.total, 'пары', 'пар', 'пар')}`;
  }

  const statAttendanceAll = $('#statAttendanceAll');
  if (statAttendanceAll) statAttendanceAll.textContent = `${allStats.percent}%`;
  const statAttendanceAllCaption = $('#statAttendanceAllCaption');
  if (statAttendanceAllCaption) {
    statAttendanceAllCaption.textContent = `${allStats.attended} из ${allStats.total} ${plural(allStats.total, 'пары', 'пар', 'пар')}`;
  }

  const statHomework = $('#statHomework');
  if (statHomework) statHomework.textContent = `${hw.percent}%`;
  const statHomeworkCaption = $('#statHomeworkCaption');
  if (statHomeworkCaption) {
    statHomeworkCaption.textContent = `${hw.done} из ${hw.total} ${plural(hw.total, 'задания', 'заданий', 'заданий')}`;
  }

  const statActiveDeadlines = $('#statActiveDeadlines');
  if (statActiveDeadlines) statActiveDeadlines.textContent = String(hw.active);
  const statActiveCaption = $('#statActiveCaption');
  if (statActiveCaption) {
    statActiveCaption.textContent = overdue
      ? `${overdue} ${plural(overdue, 'просрочено', 'просрочено', 'просрочено')}`
      : 'невыполненных заданий';
  }

  const statAchievements = $('#statAchievements');
  if (statAchievements) statAchievements.textContent = `${achievements.length}/${ACHIEVEMENTS.length}`;

  renderWeekChart();
}

function renderWeekChart() {
  const chart = $('#weekChart');
  if (!chart) return;

  const daysToShow = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = addDays(new Date(), -offset);
    daysToShow.push({
      key: dateKey(date),
      date
    });
  }

  chart.innerHTML = daysToShow.map(({ key, date }) => {
    const marked = (Array.isArray(days[key]) ? days[key] : [])
      .filter((entry) => entry.attended !== null);
    const attended = marked.filter((entry) => entry.attended === true).length;
    const missed = marked.filter((entry) => entry.attended === false).length;
    const total = marked.length;
    const rate = total ? Math.round((attended / total) * 100) : 0;
    const isToday = key === todayKey();
    const barClass = total === 0
      ? ''
      : missed === 0 && attended > 0
        ? 'good'
        : attended === 0
          ? 'bad'
          : 'mixed';
    const barHeight = total ? Math.max(rate, 7) : 3;
    const ratio = total ? `${attended}/${total}` : '—';
    const label = total
      ? `${attended} из ${total}, пропущено: ${missed}`
      : 'Без отметок';

    return `
      <div class="chart-day${isToday ? ' is-today' : ''}" title="${escapeHtml(`${formatLongDate(date)} — ${label}`)}">
        <div class="chart-plot">
          <span class="chart-bar ${barClass}" style="height:${barHeight}%"></span>
        </div>
        <span class="chart-weekday">${WEEKDAYS_SHORT[weekdayFromDate(date)]}</span>
        <span class="chart-date">${formatNumericDate(date)}</span>
        <span class="chart-ratio${total ? '' : ' is-empty'}">${ratio}</span>
      </div>
    `;
  }).join('');
}

/* ---------- достижения ---------- */

function renderAchievements() {
  const grid = $('#achievementGrid');
  if (!grid) return;

  const count = achievements.length;
  const total = ACHIEVEMENTS.length;
  const percent = Math.round((count / total) * 100);

  const countPill = $('#achievementsCountPill');
  if (countPill) countPill.textContent = `${count} / ${total}`;
  const summary = $('#achievementsSummary');
  if (summary) summary.textContent = `${count} из ${total}`;
  const bar = $('#achievementsBar');
  if (bar) bar.style.width = `${percent}%`;

  grid.innerHTML = ACHIEVEMENTS.map((achievement) => {
    const isUnlocked = achievements.includes(achievement.id);

    return `
      <article class="achievement-card ${isUnlocked ? 'is-unlocked' : 'is-locked'}" title="${escapeHtml(achievement.condition)}">
        <div class="achievement-top">
          <span class="achievement-icon" aria-hidden="true">${achievement.icon}</span>
          <span class="achievement-state" aria-hidden="true">
            <svg class="icon"><use href="${isUnlocked ? '#i-check' : '#i-lock'}"></use></svg>
          </span>
        </div>
        <h4>${escapeHtml(achievement.name)}</h4>
        <p>${escapeHtml(achievement.condition)}</p>
        <span class="achievement-status">${isUnlocked ? 'Получено' : 'Не открыто'}</span>
      </article>
    `;
  }).join('');
}

/* ---------- профиль ---------- */

function renderProfile() {
  if (!$('#profileBigAvatar')) return;

  const progress = overallProgress();
  const allStats = allAttendanceStats();
  const hw = homeworkStats();
  const streak = calculateStreak();

  const bigAvatar = $('#profileBigAvatar');
  if (bigAvatar) bigAvatar.textContent = profile.avatar;
  const nickDisplay = $('#profileNickDisplay');
  if (nickDisplay) nickDisplay.textContent = profile.nick;
  const nickInput = $('#profileNickInput');
  if (nickInput && document.activeElement !== nickInput) nickInput.value = profile.nick;

  const picker = $('#avatarPicker');
  if (picker) {
    picker.innerHTML = AVATARS.map((avatar) => `
      <button class="avatar-option${profile.avatar === avatar ? ' is-selected' : ''}" type="button" data-avatar="${escapeHtml(avatar)}" aria-label="Выбрать аватар ${escapeHtml(avatar)}" aria-pressed="${profile.avatar === avatar}" title="${escapeHtml(avatar)}">
        ${avatar}
      </button>
    `).join('');
  }

  const profileOverall = $('#profileOverall');
  if (profileOverall) profileOverall.innerHTML = `${progress}<span>%</span>`;
  const profileRing = $('#profileRing');
  if (profileRing) profileRing.style.setProperty('--progress', String(progress));

  const profileStreak = $('#profileStreak');
  if (profileStreak) profileStreak.textContent = String(streak);
  const profileAttendance = $('#profileAttendance');
  if (profileAttendance) profileAttendance.textContent = `${allStats.percent}%`;
  const profileHomework = $('#profileHomework');
  if (profileHomework) profileHomework.textContent = `${hw.percent}%`;

  const achievementsCount = $('#profileAchievementsCount');
  if (achievementsCount) achievementsCount.textContent = String(achievements.length);

  const earnedList = $('#profileAchievementsList');
  if (earnedList) {
    const earned = ACHIEVEMENTS.filter((achievement) => achievements.includes(achievement.id));

    if (!earned.length) {
      earnedList.innerHTML = '<p class="earned-empty">Пока пусто. Отметь первую пару или закрой домашку — первый бейдж не заставит себя ждать.</p>';
    } else {
      earnedList.innerHTML = earned.map((achievement) => `
        <span class="earned-chip">
          <span aria-hidden="true">${achievement.icon}</span>${escapeHtml(achievement.name)}
        </span>
      `).join('');
    }
  }
}

/* ---------- диалоги ---------- */

function closeDialogElement(dialog) {
  if (dialog && typeof dialog.close === 'function' && dialog.open) {
    dialog.close();
  }
}

function showDialogElement(dialog) {
  if (!dialog) return;
  if (!dialog.open) dialog.showModal();
}

function clearFormValidity(form) {
  if (!form) return;
  $$('input, select, textarea', form).forEach((field) => {
    if (typeof field.setCustomValidity === 'function') field.setCustomValidity('');
  });
}

function openScheduleDialog(options = {}) {
  const dialog = $('#scheduleDialog');
  const form = $('#scheduleForm');
  if (!dialog || !form) return;

  clearFormValidity(form);
  form.reset();
  const title = $('#scheduleDialogTitle');
  const idInput = $('#schedId');
  const subjectInput = $('#schedSubject');
  const dayInput = $('#schedDay');
  const timeInput = $('#schedTime');
  const roomInput = $('#schedRoom');
  const editing = options.id ? schedule.find((item) => item.id === options.id) : null;

  idInput.value = editing ? editing.id : '';
  title.textContent = editing ? 'Редактировать пару' : 'Добавить пару';
  subjectInput.value = editing ? editing.subject : '';
  dayInput.value = String(editing ? editing.dayOfWeek : (Number.isInteger(options.day) ? options.day : mondayIndex()));
  timeInput.value = editing ? editing.time : '';
  roomInput.value = editing ? editing.room : '';

  showDialogElement(dialog);
  window.setTimeout(() => subjectInput.focus(), 30);
}

function openOneoffDialog() {
  const dialog = $('#oneoffDialog');
  const form = $('#oneoffForm');
  if (!dialog || !form) return;

  clearFormValidity(form);
  form.reset();
  showDialogElement(dialog);
  window.setTimeout(() => $('#oneoffSubject')?.focus(), 30);
}

function updateSubjectSuggestions() {
  const datalist = $('#subjectSuggestions');
  if (!datalist) return;
  const subjects = Array.from(new Set([
    ...schedule.map((item) => item.subject),
    ...homework.map((task) => task.subject)
  ].filter(Boolean))).sort((a, b) => a.localeCompare(b, 'ru'));

  datalist.innerHTML = subjects
    .map((subject) => `<option value="${escapeHtml(subject)}"></option>`)
    .join('');
}

function openHomeworkDialog(options = {}) {
  const dialog = $('#homeworkDialog');
  const form = $('#homeworkForm');
  if (!dialog || !form) return;

  clearFormValidity(form);
  form.reset();
  updateSubjectSuggestions();

  const title = $('#homeworkDialogTitle');
  const idInput = $('#hwId');
  const subjectInput = $('#hwSubject');
  const textInput = $('#hwText');
  const deadlineInput = $('#hwDeadline');
  const priorityInput = $('#hwPriority');
  const editing = options.id ? homework.find((task) => task.id === options.id) : null;

  idInput.value = editing ? editing.id : '';
  title.textContent = editing ? 'Редактировать задание' : 'Добавить домашку';
  subjectInput.value = editing ? editing.subject : '';
  textInput.value = editing ? editing.text : '';
  deadlineInput.value = editing ? editing.deadline : dateKey(addDays(new Date(), 2));
  priorityInput.value = editing ? editing.priority : 'medium';

  showDialogElement(dialog);
  window.setTimeout(() => subjectInput.focus(), 30);
}

/* ---------- действия с парами ---------- */

function renderAll() {
  renderChrome();
  renderToday();
  renderSchedule();
  renderHomework();
  renderStats();
  renderAchievements();
  renderProfile();
}

function setAttendance(entryId, attended) {
  const key = todayKey();
  const entries = Array.isArray(days[key]) ? days[key] : syncTodaySessions();
  const entry = entries.find((item) => item.id === entryId);
  if (!entry) return;

  const nextValue = entry.attended === attended ? null : attended;
  entry.attended = nextValue;
  entry.markedAt = nextValue === null ? null : new Date().toISOString();

  saveDays();

  if (nextValue !== null) {
    evaluateAchievements(true);
  }

  renderAll();
}

function toggleNote(entryId) {
  if (expandedNotes.has(entryId)) {
    expandedNotes.delete(entryId);
  } else {
    expandedNotes.add(entryId);
  }
  renderToday();
}

function handleNoteInput(event) {
  const textarea = event.target.closest('[data-note-input]');
  if (!textarea) return;

  const card = textarea.closest('[data-lesson-id]');
  if (!card) return;

  const key = todayKey();
  const entries = Array.isArray(days[key]) ? days[key] : [];
  const entry = entries.find((item) => item.id === card.dataset.lessonId);
  if (!entry) return;

  entry.note = cleanMultiline(textarea.value, 600);
  saveDays();

  const trigger = card.querySelector('[data-note-toggle]');
  if (trigger) {
    const filled = Boolean(textarea.value.trim());
    trigger.classList.toggle('is-filled', filled);
    const label = trigger.querySelector('span');
    if (label) label.textContent = filled ? 'Заметка' : 'Добавить заметку';
  }
}

function deleteOneoff(entryId) {
  const key = todayKey();
  const entries = Array.isArray(days[key]) ? days[key] : [];
  const entry = entries.find((item) => item.id === entryId);

  if (!entry || entry.scheduleId) return;
  if (!window.confirm(`Удалить разовую пару «${entry.title}»?`)) return;

  days[key] = entries.filter((item) => item.id !== entryId);
  if (!days[key].length) delete days[key];
  saveDays();

  expandedNotes.delete(entryId);
  renderAll();
  showToast({
    icon: '🗑️',
    type: 'success',
    title: 'Разовая пара удалена',
    text: 'Следующие пары на сегодня остались на месте.'
  });
}

function handleOneoffSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const subjectInput = $('#oneoffSubject');
  const timeInput = $('#oneoffTime');
  const roomInput = $('#oneoffRoom');
  const subject = cleanText(subjectInput.value, 60);
  const time = cleanTime(timeInput.value);
  const room = cleanText(roomInput.value, 24);

  subjectInput.setCustomValidity('');
  timeInput.setCustomValidity('');

  if (!subject) {
    subjectInput.setCustomValidity('Введи название предмета.');
    subjectInput.reportValidity();
    return;
  }

  if (!time) {
    timeInput.setCustomValidity('Укажи время пары.');
    timeInput.reportValidity();
    return;
  }

  syncTodaySessions();
  const key = todayKey();
  const entries = Array.isArray(days[key]) ? days[key] : [];
  entries.push({
    id: uid('lesson'),
    scheduleId: null,
    title: subject,
    time,
    room,
    attended: null,
    markedAt: null,
    note: '',
    custom: true
  });

  days[key] = entries.sort(compareLessons);
  saveDays();
  closeDialogElement($('#oneoffDialog'));
  form.reset();
  evaluateAchievements(true);
  renderAll();

  showToast({
    icon: '🌤️',
    type: 'success',
    title: 'Разовая пара добавлена',
    text: 'Она появилась только на сегодня — расписание не менялось.'
  });
}

/* ---------- действия с расписанием ---------- */

function handleScheduleSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const idInput = $('#schedId');
  const subjectInput = $('#schedSubject');
  const dayInput = $('#schedDay');
  const timeInput = $('#schedTime');
  const roomInput = $('#schedRoom');
  const subject = cleanText(subjectInput.value, 60);
  const dayOfWeek = Number(dayInput.value);
  const time = cleanTime(timeInput.value);
  const room = cleanText(roomInput.value, 24);
  const editingId = idInput.value;

  subjectInput.setCustomValidity('');
  timeInput.setCustomValidity('');

  if (!subject) {
    subjectInput.setCustomValidity('Введи название предмета.');
    subjectInput.reportValidity();
    return;
  }

  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
    dayInput.setCustomValidity('Выбери день недели.');
    dayInput.reportValidity();
    return;
  }

  if (!time) {
    timeInput.setCustomValidity('Укажи время пары.');
    timeInput.reportValidity();
    return;
  }

  const editing = editingId ? schedule.find((item) => item.id === editingId) : null;

  if (editing) {
    editing.subject = subject;
    editing.dayOfWeek = dayOfWeek;
    editing.time = time;
    editing.room = room;
  } else {
    schedule.push({
      id: uid('schedule'),
      subject,
      dayOfWeek,
      time,
      room
    });
  }

  saveSchedule();
  syncTodaySessions();
  closeDialogElement($('#scheduleDialog'));
  form.reset();
  evaluateAchievements(true);
  renderAll();

  showToast({
    icon: '📅',
    type: 'success',
    title: editing ? 'Пара обновлена' : 'Пара добавлена',
    text: `${WEEKDAYS_FULL[dayOfWeek]}, ${time} · ${subject}.`
  });
}

function deleteSchedule(id) {
  const lesson = schedule.find((item) => item.id === id);
  if (!lesson) return;

  if (!window.confirm(`Удалить «${lesson.subject}» из расписания на ${WEEKDAYS_FULL[lesson.dayOfWeek].toLowerCase()}?`)) {
    return;
  }

  schedule = schedule.filter((item) => item.id !== id);
  saveSchedule();
  syncTodaySessions();
  evaluateAchievements(true);
  renderAll();

  showToast({
    icon: '🗓️',
    type: 'success',
    title: 'Пара удалена из расписания',
    text: `${lesson.subject} больше не появится в этот день недели.`
  });
}

/* ---------- действия с домашкой ---------- */

function toggleHomework(id, checked) {
  const task = homework.find((item) => item.id === id);
  if (!task) return;

  task.done = checked;
  task.doneAt = checked ? new Date().toISOString() : null;
  saveHomework();
  evaluateAchievements(true);
  renderAll();
}

function handleHomeworkSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const idInput = $('#hwId');
  const subjectInput = $('#hwSubject');
  const textInput = $('#hwText');
  const deadlineInput = $('#hwDeadline');
  const priorityInput = $('#hwPriority');
  const subject = cleanText(subjectInput.value, 60);
  const text = cleanText(textInput.value, 300);
  const deadline = deadlineInput.value;
  const priority = ['low', 'medium', 'high'].includes(priorityInput.value)
    ? priorityInput.value
    : 'medium';
  const editingId = idInput.value;

  subjectInput.setCustomValidity('');
  textInput.setCustomValidity('');
  deadlineInput.setCustomValidity('');

  if (!subject) {
    subjectInput.setCustomValidity('Введи предмет или выбери из подсказок.');
    subjectInput.reportValidity();
    return;
  }

  if (!text) {
    textInput.setCustomValidity('Опиши задание хотя бы коротко.');
    textInput.reportValidity();
    return;
  }

  if (!isDateKey(deadline)) {
    deadlineInput.setCustomValidity('Выбери дату дедлайна.');
    deadlineInput.reportValidity();
    return;
  }

  const editing = editingId ? homework.find((task) => task.id === editingId) : null;

  if (editing) {
    editing.subject = subject;
    editing.text = text;
    editing.deadline = deadline;
    editing.priority = priority;
  } else {
    homework.push({
      id: uid('homework'),
      subject,
      text,
      deadline,
      priority,
      done: false,
      doneAt: null
    });
  }

  saveHomework();
  closeDialogElement($('#homeworkDialog'));
  form.reset();
  evaluateAchievements(true);
  renderAll();

  showToast({
    icon: editing ? '✏️' : '📚',
    type: 'success',
    title: editing ? 'Задание обновлено' : 'Задание добавлено',
    text: `${subject} · дедлайн ${formatShortDate(deadline)}.`
  });
}

function deleteHomework(id) {
  const task = homework.find((item) => item.id === id);
  if (!task) return;
  if (!window.confirm(`Удалить задание «${task.text}»?`)) return;

  homework = homework.filter((item) => item.id !== id);
  saveHomework();
  evaluateAchievements(true);
  renderAll();

  showToast({
    icon: '🗑️',
    type: 'success',
    title: 'Задание удалено',
    text: 'Если оно уже было выполнено, коллекция достижений не изменится.'
  });
}

/* ---------- профиль ---------- */

function handleProfileSubmit(event) {
  event.preventDefault();
  const input = $('#profileNickInput');
  if (!input) return;
  const nick = input.value.trim().slice(0, 24);

  input.setCustomValidity('');

  if (!nick) {
    input.setCustomValidity('Ник не может быть пустым.');
    input.reportValidity();
    return;
  }

  profile.nick = nick;
  saveProfile();
  renderChrome();
  renderProfile();

  showToast({
    icon: '✨',
    type: 'success',
    title: 'Ник обновлён',
    text: `Теперь в CampusStreak ты — ${nick}.`
  });
}

function handleAvatarPick(avatar) {
  if (!AVATARS.includes(avatar)) return;
  profile.avatar = avatar;
  saveProfile();
  renderChrome();
  renderProfile();
}

/* ---------- экспорт / импорт / сброс ---------- */

function exportData() {
  exportCount += 1;
  saveEngagementStats();
  evaluateAchievements(true);

  const payload = {
    app: 'CampusStreak',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    schedule,
    days,
    homework,
    achievements,
    appVisits,
    visitedScreens,
    exportCount
  };

  try {
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campusstreak-backup-${todayKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);

    showToast({
      icon: '📦',
      type: 'success',
      title: 'JSON-файл скачан',
      text: 'В нём весь профиль, расписание, отметки, домашка и достижения.'
    });
  } catch (error) {
    showToast({
      icon: '⚠️',
      type: 'error',
      title: 'Не удалось экспортировать данные',
      text: 'Попробуй ещё раз в Chrome, Edge или Firefox.'
    });
  }
}

function parseImportPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('В JSON должен быть объект с данными CampusStreak.');
  }

  if (raw.app && raw.app !== 'CampusStreak') {
    throw new Error('Это резервная копия другого приложения.');
  }

  const requiredFields = ['profile', 'schedule', 'days', 'homework'];
  if (requiredFields.some((field) => !(field in raw))) {
    throw new Error('В файле не хватает обязательных полей CampusStreak.');
  }

  const parsed = {
    profile: normalizeProfile(raw.profile),
    schedule: normalizeSchedule(raw.schedule),
    days: normalizeDays(raw.days),
    homework: normalizeHomework(raw.homework),
    achievements: normalizeAchievements(raw.achievements),
    appVisits: Number.isSafeInteger(raw.appVisits) && raw.appVisits >= 0 ? raw.appVisits : appVisits,
    visitedScreens: Array.isArray(raw.visitedScreens) ? normalizeVisitedScreens(raw.visitedScreens) : [...visitedScreens],
    exportCount: Number.isSafeInteger(raw.exportCount) && raw.exportCount >= 0 ? raw.exportCount : exportCount
  };

  if (
    !Array.isArray(raw.schedule) ||
    typeof raw.days !== 'object' ||
    raw.days === null ||
    !Array.isArray(raw.homework)
  ) {
    throw new Error('Структура данных в файле повреждена.');
  }

  return parsed;
}

async function handleImportFile(event) {
  const input = event.currentTarget;
  const file = input.files && input.files[0];
  if (!file) return;

  try {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error('Файл больше 2 МБ. Скорее всего, это не резервная копия CampusStreak.');
    }

    const text = await file.text();
    let raw;

    try {
      raw = JSON.parse(text);
    } catch (error) {
      throw new Error('Не удалось прочитать JSON. Проверь, что файл не повреждён.');
    }

    const parsed = parseImportPayload(raw);
    const confirmed = window.confirm(
      `Импортировать данные из файла «${file.name}»?\n\nТекущие данные в этом браузере будут заменены.\nВ файле: ${parsed.schedule.length} ${plural(parsed.schedule.length, 'пара', 'пары', 'пар')} в расписании, ${parsed.homework.length} ${plural(parsed.homework.length, 'задание', 'задания', 'заданий')}, ${parsed.achievements.length} ${plural(parsed.achievements.length, 'достижение', 'достижения', 'достижений')}.`
    );

    if (!confirmed) return;

    profile = parsed.profile;
    schedule = parsed.schedule;
    days = parsed.days;
    homework = parsed.homework;
    achievements = parsed.achievements;
    appVisits = parsed.appVisits;
    visitedScreens = parsed.visitedScreens;
    exportCount = parsed.exportCount;
    homeworkFilter = 'all';
    expandedNotes.clear();

    syncTodaySessions();
    evaluateAchievements(true);
    saveAll();
    renderAll();

    showToast({
      icon: '📥',
      type: 'success',
      title: 'Данные импортированы',
      text: `Загружено: ${schedule.length} ${plural(schedule.length, 'пара', 'пары', 'пар')}, ${homework.length} ${plural(homework.length, 'задание', 'задания', 'заданий')}, ${achievements.length} ${plural(achievements.length, 'достижение', 'достижения', 'достижений')}.`
    });
  } catch (error) {
    showToast({
      icon: '⚠️',
      type: 'error',
      title: 'Импорт не получился',
      text: error && error.message ? error.message : 'Проверь JSON-файл и попробуй снова.'
    });
  } finally {
    input.value = '';
  }
}

function resetAllData() {
  const confirmed = window.confirm(
    'Сбросить весь прогресс CampusStreak?\n\nБудут удалены расписание, отметки, домашка, профиль и достижения. Это действие нельзя отменить. На всякий случай сначала сделай экспорт.'
  );

  if (!confirmed) return;

  Object.values(STORAGE).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      // Если localStorage недоступен, просто очищаем состояние в памяти.
    }
  });

  profile = { ...DEFAULT_PROFILE };
  schedule = [];
  days = {};
  homework = [];
  achievements = [];
  appVisits = 0;
  visitedScreens = [];
  exportCount = 0;
  homeworkFilter = 'all';
  expandedNotes.clear();
  lastKnownDay = todayKey();

  renderAll();

  showToast({
    icon: '🧼',
    type: 'success',
    title: 'Всё сброшено',
    text: 'CampusStreak снова как новый. Можно начинать с чистого листа.'
  });
}

/* ---------- обработчики событий ---------- */

function handleGlobalClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const screenButton = target.closest('[data-screen]');
  if (screenButton) {
    event.preventDefault();
    switchScreen(screenButton.dataset.screen);
    return;
  }

  const markButton = target.closest('[data-mark]');
  if (markButton) {
    const card = markButton.closest('[data-lesson-id]');
    if (card) {
      setAttendance(card.dataset.lessonId, markButton.dataset.mark === 'true');
    }
    return;
  }

  const noteToggle = target.closest('[data-note-toggle]');
  if (noteToggle) {
    const card = noteToggle.closest('[data-lesson-id]');
    if (card) toggleNote(card.dataset.lessonId);
    return;
  }

  const deleteOneoffButton = target.closest('[data-delete-oneoff]');
  if (deleteOneoffButton) {
    deleteOneoff(deleteOneoffButton.dataset.deleteOneoff);
    return;
  }

  const oneoffOpen = target.closest('[data-open-oneoff]');
  if (oneoffOpen) {
    openOneoffDialog();
    return;
  }

  const scheduleOpen = target.closest('[data-open-schedule]');
  if (scheduleOpen) {
    const rawDay = scheduleOpen.dataset.day;
    const day = rawDay === undefined ? undefined : Number(rawDay);
    openScheduleDialog({ day: Number.isInteger(day) ? day : undefined });
    return;
  }

  const scheduleEdit = target.closest('[data-edit-schedule]');
  if (scheduleEdit) {
    openScheduleDialog({ id: scheduleEdit.dataset.editSchedule });
    return;
  }

  const scheduleDelete = target.closest('[data-delete-schedule]');
  if (scheduleDelete) {
    deleteSchedule(scheduleDelete.dataset.deleteSchedule);
    return;
  }

  const homeworkOpen = target.closest('[data-add-homework]');
  if (homeworkOpen) {
    openHomeworkDialog();
    return;
  }

  const homeworkEdit = target.closest('[data-edit-homework]');
  if (homeworkEdit) {
    openHomeworkDialog({ id: homeworkEdit.dataset.editHomework });
    return;
  }

  const homeworkDelete = target.closest('[data-delete-homework]');
  if (homeworkDelete) {
    deleteHomework(homeworkDelete.dataset.deleteHomework);
    return;
  }

  const filterButton = target.closest('[data-filter-homework]');
  if (filterButton) {
    homeworkFilter = filterButton.dataset.filterHomework;
    renderHomework();
    return;
  }

  const avatarButton = target.closest('[data-avatar]');
  if (avatarButton) {
    handleAvatarPick(avatarButton.dataset.avatar);
    return;
  }

  if (target.closest('[data-export]')) {
    exportData();
    return;
  }

  if (target.closest('[data-import-trigger]')) {
    const importInput = $('#importFile');
    if (importInput) importInput.click();
    return;
  }

  if (target.closest('[data-reset]')) {
    resetAllData();
    return;
  }

  const lessonCard = target.closest('[data-lesson-id]');
  if (
    lessonCard &&
    !target.closest('button, a, input, textarea, label, select, .note-panel')
  ) {
    toggleNote(lessonCard.dataset.lessonId);
  }
}

function handleHomeworkChange(event) {
  const checkbox = event.target.closest('[data-task-toggle]');
  if (!checkbox) return;
  toggleHomework(checkbox.dataset.taskToggle, checkbox.checked);
}

function bindEvents() {
  document.addEventListener('click', handleGlobalClick);

  $$('[data-close-dialog]').forEach((button) => {
    button.addEventListener('click', () => closeDialogElement(button.closest('dialog')));
  });

  $$('.dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialogElement(dialog);
    });
  });

  $$('.dialog input, .dialog textarea, .dialog select').forEach((field) => {
    field.addEventListener('input', () => field.setCustomValidity(''));
  });

  const scheduleForm = $('#scheduleForm');
  if (scheduleForm) scheduleForm.addEventListener('submit', handleScheduleSubmit);

  const oneoffForm = $('#oneoffForm');
  if (oneoffForm) oneoffForm.addEventListener('submit', handleOneoffSubmit);

  const homeworkForm = $('#homeworkForm');
  if (homeworkForm) homeworkForm.addEventListener('submit', handleHomeworkSubmit);

  const profileForm = $('#profileForm');
  if (profileForm) profileForm.addEventListener('submit', handleProfileSubmit);

  const todayList = $('#todayList');
  if (todayList) todayList.addEventListener('input', handleNoteInput);

  const homeworkList = $('#homeworkList');
  if (homeworkList) homeworkList.addEventListener('change', handleHomeworkChange);

  const importInput = $('#importFile');
  if (importInput) importInput.addEventListener('change', handleImportFile);
}

/* ---------- смена дня без перезагрузки ---------- */

function checkForNewDay(notify = true) {
  const key = todayKey();
  if (key === lastKnownDay) return;

  lastKnownDay = key;
  expandedNotes.clear();
  syncTodaySessions();
  evaluateAchievements(false);
  renderAll();

  if (notify) {
    showToast({
      icon: '🌅',
      title: 'Новый день — новый шанс',
      text: 'Экран «Сегодня» и статистика уже обновились.'
    });
  }
}

function startDayWatcher() {
  window.setInterval(() => checkForNewDay(true), 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkForNewDay(true);
  });
}

/* ---------- запуск ---------- */

function init() {
  loadState();
  appVisits += 1;
  recordScreenVisit('today', false);
  saveEngagementStats();
  bindEvents();
  syncTodaySessions();
  evaluateAchievements(false);
  saveAll();
  renderAll();
  startDayWatcher();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
