// Дневник. Записи лежат в этом браузере; общие данные двух телефонов — в хранилище, шифром.
(() => {
  'use strict';

  const KEY = 'couple-app-v2';
  const PIN_KEY = 'couple-app-pin';
  const OPEN_KEY = 'couple-app-open';
  const RELOCK_MS = 3 * 60 * 1000;
  const SYNC_KEY = 'couple-app-sync';
  const BACKUP_KEY = 'couple-app-backup';
  const BIO_KEY = 'couple-app-bio';
  // общий код: 20 знаков без похожих друг на друга букв и цифр
  const CODE_ABC = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
  const CODE_LEN = 20;
  const FB_SDK = 'https://www.gstatic.com/firebasejs/12.0.0';
  // адрес общего хранилища; пока он пустой, общие данные выключены и кнопок для них нет
  const FIREBASE = {
    apiKey: 'AIzaSyB7atb8aEBIXptiUvGgFy2qjU6o_xWO_TU',
    authDomain: 'dnevnik-c6f21.firebaseapp.com',
    projectId: 'dnevnik-c6f21',
    storageBucket: 'dnevnik-c6f21.firebasestorage.app',
    messagingSenderId: '583988573091',
    appId: '1:583988573091:web:ab8c76fec49bb2704ce016',
  };
  const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const CATS = { go: 'Сходить', trip: 'Поехать', watch: 'Посмотреть', home: 'Дома' };
  const CAT_ICON = { go: 'pin', trip: 'trip', watch: 'film', home: 'home' };
  const QUESTIONS = [
    'Какой момент этой недели хочется запомнить?',
    'Какая песня сейчас про нас?',
    'Какое блюдо для тебя — вкус детства?',
    'Чему ты хочешь научиться в следующем году?',
    'Куда поедем, если завтра можно всё?',
    'Что я делаю такого, от чего тебе спокойно?',
    'Каким было твоё первое впечатление обо мне?',
    'Что нового попробуем вместе в этом году?',
    'Какая наша фотография тебе нравится больше всех и почему?',
    'За что сегодня хочется сказать спасибо?',
    'Какой наш день хочется прожить ещё раз?',
    'Что тебя в последнее время смешит?',
    'Какая мелочь делает твой день лучше?',
    'О чём ты мечтаешь, но редко говоришь вслух?',
    'Какой фильм посмотрим в следующий раз?',
    'Что у нас получается лучше всего вдвоём?',
    'Какой подарок запомнился тебе сильнее всего?',
    'Где ты чувствуешь себя как дома?',
    'Чего тебе хочется от меня чаще?',
    'Какое место в городе — наше?',
    'Каким ты видишь наш обычный вечер через пять лет?',
    'Что тебя сейчас больше всего волнует?',
    'Какая моя привычка тебе нравится?',
    'Что вкусного приготовим на выходных?',
  ];
  // игра: один выбирает про себя, второй угадывает
  const QUIZ = [
    ['Чай', 'Кофе'], ['Море', 'Горы'], ['Утро', 'Ночь'], ['Сладкое', 'Солёное'],
    ['Кино дома', 'Кинотеатр'], ['Лето', 'Зима'], ['Город', 'Природа'], ['Звонок', 'Сообщение'],
    ['Плов', 'Манты'], ['План', 'Экспромт'], ['Собака', 'Кошка'], ['Танцевать', 'Петь'],
  ];
  const BUDGETS = ['Бесплатно', 'До 1000', 'Не жалко'];
  const WHERE = { home: 'Дома', city: 'В городе', out: 'За городом' };
  const WHERE_CAT = { home: 'home', city: 'go', out: 'trip' };
  // идея, бюджет (0–2), где
  const IDEAS = [
    ['Ужин при свечах из того, что есть дома', 0, 'home'],
    ['Киномарафон с пледом и чаем', 0, 'home'],
    ['Вечер настольных игр', 0, 'home'],
    ['Пересмотреть общие фото и собрать альбом', 0, 'home'],
    ['Приготовить вместе новое блюдо', 1, 'home'],
    ['Пицца на дом и сериал', 1, 'home'],
    ['Ужин из любимого ресторана с доставкой', 2, 'home'],
    ['Прогулка в ботаническом саду', 0, 'city'],
    ['Прогулка по Эркиндику с кофе', 1, 'city'],
    ['Кино на последний сеанс', 1, 'city'],
    ['Каток вечером', 1, 'city'],
    ['Кофейня, в которой ещё не были', 1, 'city'],
    ['Боулинг или бильярд', 1, 'city'],
    ['Ужин в ресторане с видом на горы', 2, 'city'],
    ['Мастер-класс: гончарка или рисование', 2, 'city'],
    ['Закат на Боз-Бёлтёке', 0, 'out'],
    ['Смотреть звёзды за городом', 0, 'out'],
    ['Пикник в Ала-Арче', 1, 'out'],
    ['Горячие источники', 2, 'out'],
    ['Выходные на Иссык-Куле', 2, 'out'],
    ['Конная прогулка в горах', 2, 'out'],
  ];

  const ICONS = {
    star: '<path d="m12 2.6 2.85 5.9 6.45.9-4.7 4.55 1.15 6.45L12 17.3l-5.75 3.1 1.15-6.45L2.7 9.4l6.45-.9Z"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checks: '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M16 2.5v4M8 2.5v4M3 10.5h18"/>',
    message: '<path d="M21 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-5 4V5.5A2.5 2.5 0 0 1 5.5 3h13A2.5 2.5 0 0 1 21 5.5Z"/>',
    list: '<path d="M11 6h10M11 12h10M11 18h10M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15v4M17 17h4"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    trip: '<path d="m3 11 19-9-9 19-2-8-8-2Z"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V19a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2Z"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"/><circle cx="12" cy="13" r="3"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    pen: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-9 5.7a1.9 1.9 0 0 1-2 0L2 7"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="2.6"/>',
    game: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7a4 4 0 0 0-4 3.6C2.4 11.400 2 14.200 2 16a3 3 0 0 0 3 3c1 0 1.500-.500 2-1l1.400-1.400a2 2 0 0 1 1.400-.600h4.400a2 2 0 0 1 1.400.600L17 18c.500.500 1 1 2 1a3 3 0 0 0 3-3c0-1.800-.400-4.600-.700-7.400a4 4 0 0 0-4-3.600Z"/>',
    back: '<path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z"/><path d="m18 9-6 6M12 9l6 6"/>',
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 10v1.2M15 10v1.2M9.3 15a3.6 3.6 0 0 0 5.4 0"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    share: '<path d="M12 15V3M8 7l4-4 4 4"/><path d="M4 13v5a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5"/>',
  };
  const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  // ---------- помощники ----------

  const $ = (s) => document.querySelector(s);
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const daysBetween = (a, b) => Math.round((b - a) / 864e5);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => n.toLocaleString('ru-RU');
  const dayMonth = (d) => `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
  const dateShort = (key) => { const d = parse(key); return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`; };
  const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function plural(n, one, few, many) {
    const a = Math.abs(n) % 100;
    const b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  const dayWord = (n) => plural(n, 'день', 'дня', 'дней');
  const daysText = (n) => `${n} ${dayWord(n)}`;
  const inDays = (n) => (n === 0 ? 'сегодня' : n === 1 ? 'завтра' : `через ${daysText(n)}`);

  function span(from, to) {
    let y = to.getFullYear() - from.getFullYear();
    let m = to.getMonth() - from.getMonth();
    let d = to.getDate() - from.getDate();
    if (d < 0) { m -= 1; d += new Date(to.getFullYear(), to.getMonth(), 0).getDate(); }
    if (m < 0) { y -= 1; m += 12; }
    return { y, m, d };
  }
  function spanText({ y, m, d }) {
    const parts = [];
    if (y) parts.push(`${y} ${plural(y, 'год', 'года', 'лет')}`);
    if (m) parts.push(`${m} ${plural(m, 'месяц', 'месяца', 'месяцев')}`);
    if (d || !parts.length) parts.push(daysText(d));
    return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} и ${parts[parts.length - 1]}` : parts[0];
  }

  // ---------- фото ----------
  // Фото лежат отдельно от записей: в IndexedDB этого браузера, а при общих данных ещё и в хранилище.
  // В записи остаётся только номер фото. На экран фото идёт коротким адресом (blob:),
  // а не всей картинкой в тексте страницы — иначе с десятками фото каждая перерисовка тормозит.

  const blobs = new Map(); // номер → адрес для показа, что уже загружено в память
  const blobWait = new Map(); // номер → идёт загрузка
  const blobTries = new Map(); // номер → сколько раз не нашли
  const moved = new Map(); // фото из старой записи, переезжающие при запуске в IndexedDB: номер → картинка текстом
  let idbP = null;

  function idb() {
    if (!idbP) {
      idbP = new Promise((res, rej) => {
        const r = indexedDB.open('couple-app', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('blobs');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
    }
    return idbP;
  }
  function idbDo(mode, fn) {
    return idb().then((db) => new Promise((res, rej) => {
      const tx = db.transaction('blobs', mode);
      const rq = fn(tx.objectStore('blobs'));
      tx.oncomplete = () => res(rq ? rq.result : undefined);
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error);
    }));
  }
  const idbGet = (id) => idbDo('readonly', (st) => st.get(id));
  const idbPut = (id, v) => idbDo('readwrite', (st) => st.put(v, id));
  const idbDel = (id) => idbDo('readwrite', (st) => st.delete(id));

  function showUrl(id, data) {
    const bytes = Uint8Array.from(atob(data.slice(data.indexOf(',') + 1)), (ch) => ch.charCodeAt(0));
    const old = blobs.get(id);
    if (old) URL.revokeObjectURL(old);
    blobs.set(id, URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })));
  }

  async function blobSave(id, data) {
    await idbPut(id, data);
    showUrl(id, data);
    await pushBlob(id);
  }

  function blobDrop(id) {
    const old = blobs.get(id);
    if (old) URL.revokeObjectURL(old);
    blobs.delete(id);
    moved.delete(id);
    idbDel(id).catch(() => {});
    dropRemoteBlob(id);
  }

  // Адрес картинки для отрисовки. Если её ещё нет в памяти — вернёт null, догрузит и перерисует страницу.
  function blobUrl(id) {
    if (!id) return null;
    if (blobs.has(id)) return blobs.get(id);
    if (!blobWait.has(id)) {
      blobWait.set(id, (async () => {
        let data = moved.get(id) || await idbGet(id).catch(() => null);
        if (!data) {
          data = await fetchBlob(id);
          if (data) idbPut(id, data).catch(() => {});
        }
        if (data) {
          showUrl(id, data);
          blobWait.delete(id);
          blobTries.delete(id);
          renderLater();
          return;
        }
        // фото ещё не доехало со второго телефона или нет связи — пробуем позже, всё реже
        const n = blobTries.get(id) || 0;
        blobTries.set(id, n + 1);
        if (n < 6) setTimeout(() => { blobWait.delete(id); renderLater(); }, 3000 * 2 ** n);
      })());
    }
    return null;
  }

  function retryBlobs() {
    if (!blobTries.size) return;
    for (const id of blobTries.keys()) blobWait.delete(id);
    blobTries.clear();
    renderLater();
  }

  function migratePhotos(s) {
    if (typeof s.photo === 'string' && s.photo) {
      const id = uid() + uid();
      moved.set(id, s.photo);
      s.photoId = id;
    }
    delete s.photo;
    if (s.photoId === undefined) s.photoId = null;
    for (const m of s.mems) {
      if (typeof m.src === 'string' && m.src) {
        const id = uid() + uid();
        moved.set(id, m.src);
        m.pid = id;
      }
      delete m.src;
      if (m.pid === undefined) m.pid = null;
    }
  }

  // порядок в списках держится на времени создания; старым записям раздаём его по текущему порядку
  function stampAll(s) {
    const base = 1700000000000;
    const asc = (list) => list.forEach((x, i) => { if (!x.ts) x.ts = base + i; });
    const desc = (list) => list.forEach((x, i) => { if (!x.ts) x.ts = base + list.length - i; });
    desc(s.plans);
    desc(s.shop);
    [s.dates, s.wishes, s.fund.log, s.mems, s.places, s.letters].forEach(asc);
  }

  // ---------- данные ----------

  // пустое начало: имена и дату задают в настройках
  function blank() {
    return {
      v: 2,
      clean: 1,
      setup: true,
      names: ['Он', 'Она'],
      start: iso(today()),
      viewer: 0,
      theme: 'dark',
      photoId: null,
      dates: [], plans: [], days: {}, pick: null,
      notes: [null, null], shop: [],
      fund: { title: 'Копилка', goal: 0, log: [] },
      mems: [], places: [], letters: [], wishes: [],
      quiz: { self: [{}, {}], guess: [{}, {}] },
      read: [0, 0],
    };
  }

  // Первые версии открывались с записями-примером. Их убираем один раз; всё, что добавили сами, остаётся.
  // Тексты примера узнаём по отпечаткам, чтобы не держать их в коде.
  const DEMO_IDS = /^(d[1-3]|p[1-9]|s[1-5]|f[1-3]|m[1-4]|g[1-4]|l[1-3]|w[1-5])$/;
  const DEMO_TEXTS = new Set([161299374, 1088453835, 1279340698, 1484349517, 1657690733, 2603332592, 2844534954, 2931234667, 2935843556, 3229522960, 3754755046]);
  function textHash(t) {
    let h = 5381;
    for (let i = 0; i < t.length; i += 1) h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0;
    return h;
  }
  const isDemo = (t) => DEMO_TEXTS.has(textHash(t));
  function dropDemo(s) {
    for (const key of ['dates', 'plans', 'shop', 'mems', 'places', 'letters', 'wishes']) s[key] = s[key].filter((x) => !DEMO_IDS.test(x.id));
    s.fund.log = s.fund.log.filter((x) => !DEMO_IDS.test(x.id));
    for (const [key, day] of Object.entries(s.days)) {
      day.a = [0, 1].map((i) => (day.a[i] && !isDemo(day.a[i]) ? day.a[i] : null));
      if (!day.a[0] && !day.a[1]) delete s.days[key];
    }
    s.notes = [0, 1].map((i) => (s.notes[i] && !isDemo(s.notes[i].text) ? s.notes[i] : null));
    if (isDemo(JSON.stringify(s.quiz.self[1] || {}))) s.quiz.self[1] = {};
    if (isDemo(`${s.fund.title}|${s.fund.goal}`)) { s.fund.title = 'Копилка'; s.fund.goal = 0; }
    if (s.pick && !s.plans.some((p) => p.id === s.pick)) s.pick = null;
    s.clean = 1;
  }

  function load() {
    try { localStorage.removeItem('couple-app-v1'); } catch (e) { /* не страшно */ }
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.names) && s.start && s.days && Array.isArray(s.plans) && Array.isArray(s.dates)) {
        if (s.theme !== 'light') s.theme = 'dark';
        const more = blank();
        for (const key of ['notes', 'shop', 'mems', 'places', 'letters', 'wishes']) if (!Array.isArray(s[key])) s[key] = more[key];
        if (!s.fund || !Array.isArray(s.fund.log)) s.fund = more.fund;
        if (!s.quiz || !Array.isArray(s.quiz.self) || !Array.isArray(s.quiz.guess)) s.quiz = more.quiz;
        if (!s.clean) dropDemo(s);
        return prepare(s);
      }
    } catch (e) { /* испорченная запись — начинаем с пустого */ }
    return prepare(blank());
  }
  function prepare(s) {
    migratePhotos(s);
    stampAll(s);
    return s;
  }
  function saveLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }
  function save() {
    const ok = saveLocal();
    syncPush();
    return ok;
  }

  const freshUi = () => ({
    filter: 'all', dateForm: false, doneOpen: false, revealed: false, draft: '', planDraft: '', planCat: 'go',
    list: 'plans', shopDraft: '', noteDraft: '', noteEdit: false, fundEdit: false,
    wishOf: null, wishDraft: '', wishPrice: '',
    letterForm: false, letterDraft: '', letterDate: '', opened: null,
    placeAdd: false, placeDraft: null, placeTitle: '',
    quizMode: 'guess', quizFlash: null,
    ideaBudget: null, ideaWhere: null, idea: null, ideaNone: false, ideaAdded: false,
    mem: null, pair: null, pastN: 30,
  });

  let state = load();
  const ui = { ...freshUi(), todayKey: iso(today()), invite: null };

  function when(key) {
    const n = daysBetween(parse(key), today());
    return n === 0 ? 'сегодня' : n === 1 ? 'вчера' : dayMonth(parse(key));
  }

  const name = (i) => esc(state.names[i]);
  const initial = (i) => esc((Array.from(state.names[i].trim())[0] || '?').toUpperCase());
  const ava = (i, size) => `<span class="ava p${i}"${size ? ` style="--s:${size}"` : ''} aria-hidden="true">${initial(i)}</span>`;

  function questionFor(key) {
    if (state.days[key]) return state.days[key].q;
    const n = daysBetween(new Date(2024, 0, 1), parse(key));
    return QUESTIONS[((n % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length];
  }

  const both = (key) => Boolean(state.days[key] && state.days[key].a[0] && state.days[key].a[1]);
  function streak() {
    const t = today();
    let n = 0;
    for (let i = both(iso(t)) ? 0 : 1; both(iso(addDays(t, -i))); i += 1) n += 1;
    return n;
  }

  function upcoming() {
    const t = today();
    const start = parse(state.start);
    const n = daysBetween(start, t) + 1;
    const out = [];
    if (n >= 1) {
      let ann = new Date(t.getFullYear(), start.getMonth(), start.getDate());
      if (ann < t) ann = new Date(t.getFullYear() + 1, start.getMonth(), start.getDate());
      const y = ann.getFullYear() - start.getFullYear();
      if (y > 0) out.push({ kind: 'ann', years: y, title: `${y} ${plural(y, 'год', 'года', 'лет')}`, when: ann, of: 365 });
      const round = Math.ceil(n / 100) * 100;
      out.push({ kind: 'round', round, title: `${round}-й день`, when: addDays(start, round - 1), of: 100 });
    }
    for (const d of state.dates) {
      const src = parse(d.date);
      let when = src;
      if (d.yearly) {
        when = new Date(t.getFullYear(), src.getMonth(), src.getDate());
        if (when < t) when = new Date(t.getFullYear() + 1, src.getMonth(), src.getDate());
      }
      if (when >= t) out.push({ kind: 'own', id: d.id, title: d.title, when, of: 365 });
    }
    return out.map((e) => ({ ...e, left: daysBetween(t, e.when) })).sort((a, b) => a.left - b.left);
  }

  // ---------- вход по коду ----------
  // Код закрывает экран от чужих глаз. В браузере записи лежат открыто,
  // в общее хранилище уходят только шифром.

  const lock = { on: false, mode: 'enter', buf: '', first: '', bad: false, canCancel: false };

  function pinSaved() {
    try {
      const p = JSON.parse(localStorage.getItem(PIN_KEY));
      return p && p.salt && p.hash ? p : null;
    } catch (e) { return null; }
  }
  function hashPin(pin, salt) {
    const s = `${salt}:${pin}`;
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let r = 0; r < 500; r += 1) {
      for (let i = 0; i < s.length; i += 1) {
        const c = s.charCodeAt(i) + r;
        h1 = Math.imul(h1 ^ c, 2654435761);
        h2 = Math.imul(h2 ^ c, 1597334677);
      }
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
  }

  function renderLock() {
    const box = $('#lock');
    box.hidden = !lock.on;
    document.body.classList.toggle('is-locked', lock.on);
    if (!lock.on) { box.innerHTML = ''; return; }
    const title = { enter: 'Введите код', old: 'Старый код', new: 'Придумайте код', repeat: 'Повторите код' }[lock.mode];
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="key" data-action="key" data-k="${n}">${n}</button>`).join('');
    let corner = '<span></span>';
    if (lock.canCancel) corner = `<button type="button" class="key key-ghost" data-action="lock-cancel" aria-label="Отмена">${icon('x')}</button>`;
    else if (lock.mode === 'enter' && bio.can && bioSaved()) corner = `<button type="button" class="key key-ghost" data-action="bio" aria-label="Войти по лицу или отпечатку">${icon('scan')}</button>`;
    box.innerHTML = `
      <div class="lock-box">
        <span class="brand-mark">${icon('star', 'fill')}</span>
        <p class="lock-title" aria-live="polite">${title}</p>
        <div class="dots${lock.bad ? ' is-bad' : ''}" role="img" aria-label="Введено ${lock.buf.length} из 4">${[0, 1, 2, 3].map((i) => `<i${i < lock.buf.length ? ' class="on"' : ''}></i>`).join('')}</div>
        <div class="pad">
          ${keys}
          ${corner}
          <button type="button" class="key" data-action="key" data-k="0">0</button>
          <button type="button" class="key key-ghost" data-action="key-back" aria-label="Стереть">${icon('back')}</button>
        </div>
      </div>`;
  }

  function unlock() {
    Object.assign(lock, { on: false, buf: '', first: '', bad: false, canCancel: false });
    try { sessionStorage.setItem(OPEN_KEY, '1'); } catch (e) { /* не страшно */ }
    renderLock();
    render();
    // первый запуск на пустом телефоне: сразу спрашиваем имена и дату (если пришли по приглашению — не нужно)
    if (state.setup) {
      delete state.setup;
      saveLocal();
      if (!ui.invite && !sync.on) openSettings();
    }
    openInvite();
  }

  function lockNow() {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    try { sessionStorage.removeItem(OPEN_KEY); } catch (e) { /* не страшно */ }
    Object.assign(lock, { on: true, mode: 'enter', buf: '', first: '', bad: false, canCancel: false });
    renderLock();
    bioUnlock();
  }

  function checkPin() {
    const code = lock.buf;
    lock.buf = '';
    if (lock.mode === 'new') { lock.first = code; lock.mode = 'repeat'; renderLock(); return; }
    if (lock.mode === 'repeat') {
      if (code !== lock.first) { lock.mode = 'new'; lock.first = ''; lock.bad = true; renderLock(); return; }
      const salt = uid() + uid();
      try { localStorage.setItem(PIN_KEY, JSON.stringify({ salt, hash: hashPin(code, salt) })); } catch (e) { /* не страшно */ }
      unlock();
      return;
    }
    const p = pinSaved();
    if (!p || hashPin(code, p.salt) !== p.hash) { lock.bad = true; renderLock(); return; }
    if (lock.mode === 'old') { lock.mode = 'new'; renderLock(); return; }
    unlock();
  }

  function pressKey(k) {
    if (!lock.on || lock.buf.length >= 4) return;
    lock.bad = false;
    lock.buf += k;
    renderLock();
    if (lock.buf.length === 4) setTimeout(checkPin, 140);
  }

  // ---------- вход по лицу или отпечатку ----------
  // Телефон сам узнаёт хозяина (Face ID, Touch ID, отпечаток) и отвечает «свой» — тогда экран открывается.
  // Это такой же замок экрана, как код; код остаётся запасным входом.

  const bio = { can: false, busy: false };
  const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));

  function bioSaved() {
    try {
      const b = JSON.parse(localStorage.getItem(BIO_KEY));
      return b && b.id ? b : null;
    } catch (e) { return null; }
  }

  async function bioCheck() {
    try {
      bio.can = Boolean(window.PublicKeyCredential) && await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch (e) { bio.can = false; }
    if (lock.on) renderLock();
  }

  async function bioEnable() {
    try {
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: 'Дневник' },
          user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'Дневник', displayName: 'Дневник' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
          timeout: 60000,
          attestation: 'none',
        },
      });
      localStorage.setItem(BIO_KEY, JSON.stringify({ id: b64u(cred.rawId) }));
      return true;
    } catch (e) { return false; }
  }

  async function bioUnlock() {
    const saved = bioSaved();
    if (!saved || !bio.can || bio.busy || !lock.on || lock.mode !== 'enter') return;
    bio.busy = true;
    try {
      const got = await navigator.credentials.get({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          allowCredentials: [{ type: 'public-key', id: unb64u(saved.id), transports: ['internal'] }],
          userVerification: 'required',
          timeout: 60000,
        },
      });
      // 33-й байт ответа — флаги; бит 4 значит «человека проверили лицом, пальцем или кодом телефона»
      const flags = new Uint8Array(got.response.authenticatorData)[32];
      if ((flags & 4) && lock.on && lock.mode === 'enter') unlock();
    } catch (e) { /* отменили или не узнали — остаётся код */ }
    bio.busy = false;
  }

  function renderBioBtn() {
    const b = $('#bio-btn');
    const ua = navigator.userAgent;
    const label = /iPhone|iPad/.test(ua) ? 'Face ID' : /Macintosh/.test(ua) ? 'Touch ID' : 'Отпечаток';
    b.hidden = !bio.can;
    b.textContent = `${label}: ${bioSaved() ? 'вкл' : 'выкл'}`;
  }

  // ---------- отрисовка ----------

  function ring(frac, inner, id) {
    const C = 2 * Math.PI * 42;
    return `
      <div class="ring">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6C8BFF"/><stop offset=".5" stop-color="#B06CFF"/><stop offset="1" stop-color="#FF5C93"/></linearGradient></defs>
          <circle class="ring-track" cx="50" cy="50" r="42"/>
          <circle class="ring-fill" cx="50" cy="50" r="42" stroke="url(#${id})" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - frac)).toFixed(1)}"/>
        </svg>
        <div class="ring-num">${inner}</div>
      </div>`;
  }

  function renderTop() {
    const dark = state.theme === 'dark';
    $('#top').innerHTML = `
      <div class="brand"><span class="brand-mark">${icon('star', 'fill')}</span><h1>Дневник</h1></div>
      ${sync.on ? '' : `<div class="seg" role="group" aria-label="Кто смотрит">
        ${[0, 1].map((i) => `<button type="button" data-action="viewer" data-i="${i}" data-fk="viewer${i}" aria-pressed="${state.viewer === i}" aria-label="Смотрит ${name(i)}">${ava(i)}<span class="seg-name">${name(i)}</span></button>`).join('')}
      </div>`}
      <button type="button" class="icon-btn" data-action="theme" data-fk="theme" aria-label="${dark ? 'Включить светлую тему' : 'Включить тёмную тему'}">${icon(dark ? 'sun' : 'moon')}</button>
      <button type="button" class="icon-btn" data-action="settings" data-fk="settings" aria-label="Настройки">${icon('sliders')}</button>`;
  }

  function hoursTogether() {
    const start = parse(state.start);
    return Math.max(0, Math.floor((Date.now() - start.getTime()) / 36e5));
  }

  function renderHero(events) {
    const t = today();
    const start = parse(state.start);
    const n = daysBetween(start, t) + 1;
    const el = $('#hero');
    const photo = blobUrl(state.photoId);
    el.classList.toggle('has-photo', Boolean(photo));

    const head = `
      ${photo ? `<div class="hero-photo" style="background-image:url('${photo}')"></div>` : ''}
      <div class="hero-top">
        <div class="pair">${ava(0)}${ava(1)}</div>
        <div class="pair-names"><strong>${name(0)} и ${name(1)}</strong><span>с ${dayMonth(start)} ${start.getFullYear()}</span></div>
        <button type="button" class="icon-btn" data-action="photo" data-fk="photo" aria-label="${state.photoId ? 'Сменить фото' : 'Добавить фото'}">${icon('camera')}</button>
      </div>`;

    if (n < 1) {
      el.innerHTML = `${head}<p class="big"><span class="big-word">Первый день впереди</span></p>`;
      return;
    }

    const s = span(start, t);
    const weeks = Math.floor((n - 1) / 7);
    const months = s.y * 12 + s.m;
    const hours = hoursTogether();
    const ann = events.find((e) => e.kind === 'ann');
    const round = events.find((e) => e.kind === 'round');
    const mile = (label, e) => `
      <div>
        <div class="mile-row"><span>${label}</span><b>${e.left === 0 ? 'сегодня' : daysText(e.left)}</b></div>
        <div class="bar"><i style="width:${Math.max(4, Math.round((1 - e.left / e.of) * 100))}%"></i></div>
      </div>`;

    el.innerHTML = `${head}
      <p class="big"><span class="big-num">${num(n)}</span><span class="big-word">${dayWord(n)}</span></p>
      ${s.y || s.m ? `<p class="big-sub">${spanText(s)}</p>` : ''}
      <div class="stats">
        <div class="stat"><b>${num(weeks)}</b><span>${plural(weeks, 'неделя', 'недели', 'недель')}</span></div>
        <div class="stat"><b>${num(months)}</b><span>${plural(months, 'месяц', 'месяца', 'месяцев')}</span></div>
        <div class="stat"><b id="hours">${num(hours)}</b><span>${plural(hours, 'час', 'часа', 'часов')}</span></div>
      </div>
      <div class="miles">
        ${round ? mile(`До ${round.round}-го дня`, round) : ''}
        ${ann ? mile('До годовщины', ann) : ''}
      </div>`;
  }

  function msg(i, html, cls = '') {
    return `<div class="msg p${i} ${cls}">${ava(i)}<div class="bubble"><span class="msg-name">${name(i)}</span>${html}</div></div>`;
  }

  function renderQuestion() {
    const key = iso(today());
    const me = state.viewer;
    const other = 1 - me;
    const day = state.days[key];
    const a = day ? day.a : [null, null];
    const s = streak();

    let partner;
    if (a[other] && a[me]) partner = msg(other, esc(a[other]), ui.revealed ? 'reveal' : '');
    else if (a[other]) partner = msg(other, `<span class="blurred" aria-hidden="true">Здесь спрятан ответ, его пока нельзя прочитать</span><span class="lock-note">${icon('lock')}После вашего ответа</span>`);
    else partner = msg(other, 'Ждём ответ', 'is-wait');

    const mine = a[me] ? msg(me, esc(a[me]), 'mine') : '';
    const form = a[me] ? '' : `
      <form class="answer-form" data-form="answer">
        <label class="sr" for="answer">Ваш ответ</label>
        <textarea id="answer" name="answer" rows="1" maxlength="400" required placeholder="Ваш ответ" data-fk="answer">${esc(ui.draft)}</textarea>
        <button type="submit" class="send" aria-label="Ответить">${icon('up')}</button>
      </form>`;

    $('#question').innerHTML = `
      <div class="tile-head">
        <span class="badge">${icon('message')}</span>
        <h2>Вопрос дня</h2>
        ${s ? `<span class="chip" title="Дней подряд">${icon('flame')}${daysText(s)}</span>` : ''}
      </div>
      <p class="q-text">${esc(questionFor(key))}</p>
      <div class="thread">${partner}${mine}</div>
      ${form}`;
  }

  function renderNotes() {
    const me = state.viewer;
    const other = 1 - me;
    const theirs = state.notes[other];
    const mine = state.notes[me];
    const time = (n) => `<span class="msg-time">${when(n.at)}</span>`;
    const theirHtml = theirs ? msg(other, esc(theirs.text) + time(theirs)) : msg(other, 'Пока пусто', 'is-wait');
    const mineHtml = mine && !ui.noteEdit
      ? `${msg(me, esc(mine.text) + time(mine), 'mine')}<button type="button" class="link" data-action="note-edit" data-fk="note">Новая</button>`
      : '';
    const form = !mine || ui.noteEdit
      ? `<form class="answer-form" data-form="note">
          <label class="sr" for="note">Ваша записка</label>
          <textarea id="note" name="note" rows="1" maxlength="200" required placeholder="Записка" data-fk="note">${esc(ui.noteDraft)}</textarea>
          <button type="submit" class="send" aria-label="Оставить записку">${icon('up')}</button>
        </form>`
      : '';
    $('#notes').innerHTML = `
      <div class="tile-head"><span class="badge">${icon('pen')}</span><h2>Записки</h2></div>
      <div class="thread">${theirHtml}${mineHtml}</div>
      ${form}`;
  }

  function renderSoon(events) {
    const [first, ...rest] = events;
    let next = '';
    if (first) {
      const frac = Math.min(1, Math.max(0.04, 1 - first.left / first.of));
      next = `
        <div class="next">
          ${ring(frac, first.left === 0 ? '<b>Сегодня</b>' : `<b>${first.left}</b><span>${dayWord(first.left)}</span>`, 'ring-soon')}
          <div>
            <p class="next-title">${esc(first.title)}</p>
            <p class="next-date">${dayMonth(first.when)}, ${WEEKDAYS[first.when.getDay()]}</p>
          </div>
        </div>`;
    }
    const rows = rest.map((e) => `
      <li>
        <span class="date-badge" aria-hidden="true"><b>${e.when.getDate()}</b><span>${MONTHS_SHORT[e.when.getMonth()]}</span></span>
        <span><span class="soon-title">${esc(e.title)}</span><span class="soon-in">${inDays(e.left)}</span></span>
        ${e.kind === 'own' ? `<button type="button" class="x" data-action="del-date" data-id="${e.id}" aria-label="Убрать дату: ${esc(e.title)}">${icon('x')}</button>` : '<span></span>'}
      </li>`).join('');

    const form = ui.dateForm
      ? `<form class="date-form" data-form="date">
          <input class="input" name="title" maxlength="60" required placeholder="Название" aria-label="Что за день">
          <div class="plan-form-row">
            <input class="input" type="date" name="date" required aria-label="Когда">
            <button type="submit" class="btn btn-main btn-plus" aria-label="Сохранить дату">${icon('check')}</button>
          </div>
          <label class="tick"><input type="checkbox" name="yearly" checked> Каждый год</label>
        </form>`
      : '';

    $('#soon').innerHTML = `
      <div class="tile-head">
        <span class="badge">${icon('calendar')}</span>
        <h2>Скоро</h2>
        <button type="button" class="x" data-action="date-form" data-fk="date-form" aria-label="${ui.dateForm ? 'Отмена' : 'Добавить дату'}">${icon(ui.dateForm ? 'x' : 'plus')}</button>
      </div>
      ${next}
      ${form}
      <ul class="soon-list">${rows}</ul>`;
  }

  function planRow(p) {
    return `
      <li class="plan${p.done ? ' is-done' : ''}">
        <input class="check" type="checkbox" id="pl-${p.id}" data-change="toggle-plan" data-id="${p.id}"${p.done ? ' checked' : ''}>
        <div>
          <label class="plan-text" for="pl-${p.id}">${esc(p.text)}</label>
          <div class="plan-meta"><span class="plan-cat">${icon(CAT_ICON[p.cat] || 'pin')}${CATS[p.cat] || ''}</span>${ava(p.by)}</div>
        </div>
        <button type="button" class="x" data-action="del-plan" data-id="${p.id}" aria-label="Убрать план: ${esc(p.text)}">${icon('x')}</button>
      </li>`;
  }

  function plansView() {
    const shown = state.plans.filter((p) => ui.filter === 'all' || p.cat === ui.filter);
    const open = shown.filter((p) => !p.done);
    const done = shown.filter((p) => p.done);
    const total = state.plans.length;
    const doneAll = state.plans.filter((p) => p.done).length;

    let pick = '';
    if (state.pick === 'none') {
      pick = `<div class="pick" role="status">
          <p class="pick-title">Все планы сделаны</p>
          <div class="pick-actions"><button type="button" class="btn btn-sm" data-action="pick-close">Скрыть</button></div>
        </div>`;
    } else if (state.pick) {
      const p = state.plans.find((x) => x.id === state.pick && !x.done);
      if (p) {
        pick = `<div class="pick" role="status">
          <p class="pick-label">${icon('sparkles')}Сегодня</p>
          <p class="pick-title">${esc(p.text)}</p>
          <div class="pick-actions">
            <button type="button" class="btn btn-sm" data-action="pick-again" data-fk="pick-again">${icon('refresh')}Ещё</button>
            <button type="button" class="btn btn-sm btn-main" data-action="pick-done">${icon('check')}Сделано</button>
            <button type="button" class="btn btn-sm" data-action="pick-close">Скрыть</button>
          </div>
        </div>`;
      }
    }

    const filters = [['all', 'Все'], ...Object.entries(CATS)]
      .map(([k, label]) => `<button type="button" class="filter" data-action="filter" data-cat="${k}" data-fk="filter-${k}" aria-pressed="${ui.filter === k}">${label}</button>`).join('');
    const cats = Object.entries(CATS)
      .map(([k, label]) => `<label class="cat"><input type="radio" name="cat" value="${k}"${ui.planCat === k ? ' checked' : ''}><span>${icon(CAT_ICON[k])}${label}</span></label>`).join('');

    return `
      <div class="plans-progress"><span>${doneAll} из ${total}</span><div class="bar"><i style="width:${total ? Math.round((doneAll / total) * 100) : 0}%"></i></div></div>
      ${pick}
      <form class="plan-form" data-form="plan">
        <div class="plan-form-row">
          <input class="input" name="plan-text" maxlength="120" required placeholder="Новый план" aria-label="Новый план" value="${esc(ui.planDraft)}" data-fk="plan-text">
          <button type="submit" class="btn btn-main btn-plus" aria-label="Записать план">${icon('plus')}</button>
        </div>
        <div class="cats" role="radiogroup" aria-label="Раздел">${cats}</div>
      </form>
      <div class="filters" role="group" aria-label="Показать">${filters}</div>
      ${open.length ? `<ul>${open.map(planRow).join('')}</ul>` : '<p class="empty">Пусто</p>'}
      ${done.length
        ? `<details class="done" id="done"${ui.doneOpen ? ' open' : ''}><summary>Сделано: ${done.length}</summary><ul>${done.map(planRow).join('')}</ul></details>`
        : ''}`;
  }

  function shopView() {
    const open = state.shop.filter((x) => !x.done);
    const done = state.shop.filter((x) => x.done);
    const row = (x) => `
      <li class="plan shop-row${x.done ? ' is-done' : ''}">
        <input class="check" type="checkbox" id="sh-${x.id}" data-change="toggle-shop" data-id="${x.id}"${x.done ? ' checked' : ''}>
        <label class="plan-text" for="sh-${x.id}">${esc(x.text)}</label>
        ${ava(x.by)}
        <button type="button" class="x" data-action="del-shop" data-id="${x.id}" aria-label="Убрать из покупок: ${esc(x.text)}">${icon('x')}</button>
      </li>`;
    return `
      <form class="plan-form" data-form="shop">
        <div class="plan-form-row">
          <input class="input" name="shop-text" maxlength="80" required placeholder="Что купить" aria-label="Что купить" value="${esc(ui.shopDraft)}" data-fk="shop-text">
          <button type="submit" class="btn btn-main btn-plus" aria-label="Добавить в покупки">${icon('plus')}</button>
        </div>
      </form>
      ${open.length ? `<ul class="shop-list">${open.map(row).join('')}</ul>` : '<p class="empty">Всё куплено</p>'}
      ${done.length
        ? `<div class="shop-done">
            <div class="shop-done-head"><span>Куплено: ${done.length}</span><button type="button" class="btn btn-sm" data-action="shop-clear">Очистить</button></div>
            <ul>${done.map(row).join('')}</ul>
          </div>`
        : ''}`;
  }

  function giftsView() {
    const me = state.viewer;
    const of = ui.wishOf === null ? 1 - me : ui.wishOf;
    const mine = of === me;
    const items = state.wishes.filter((w) => w.of === of);
    const who = [1 - me, me]
      .map((i) => `<button type="button" class="filter" data-action="wish-of" data-i="${i}" data-fk="wish-of-${i}" aria-pressed="${of === i}">${ava(i)}${i === me ? 'Мои' : name(i)}</button>`).join('');
    // «подарю» видит только тот, кто дарит: хозяину списка сюрприз не показываем
    const row = (w) => `
      <li class="plan gift-row${!mine && w.taken ? ' is-taken' : ''}">
        <span class="gift-ic">${icon('gift')}</span>
        <div><span class="plan-text">${esc(w.text)}</span>${w.price ? `<span class="gift-price">${num(w.price)} сом</span>` : ''}</div>
        ${mine
          ? `<button type="button" class="x" data-action="del-wish" data-id="${w.id}" aria-label="Убрать желание: ${esc(w.text)}">${icon('x')}</button>`
          : `<button type="button" class="btn btn-sm${w.taken ? ' btn-main' : ''}" data-action="wish-take" data-id="${w.id}" data-fk="wish-${w.id}" aria-pressed="${w.taken}">${w.taken ? icon('check') : ''}Подарю</button>`}
      </li>`;
    const form = mine
      ? `<form class="plan-form" data-form="wish">
          <div class="plan-form-row">
            <input class="input" name="wish-text" maxlength="80" required placeholder="Чего хочется" aria-label="Чего хочется" value="${esc(ui.wishDraft)}" data-fk="wish-text">
            <input class="input wish-price" name="wish-price" type="number" inputmode="numeric" min="0" step="1" placeholder="Цена" aria-label="Цена, сом" value="${esc(ui.wishPrice)}" data-fk="wish-price">
            <button type="submit" class="btn btn-main btn-plus" aria-label="Добавить желание">${icon('plus')}</button>
          </div>
        </form>`
      : '';
    return `
      <div class="filters gift-who" role="group" aria-label="Чей список">${who}</div>
      ${form}
      ${items.length ? `<ul>${items.map(row).join('')}</ul>` : '<p class="empty">Пусто</p>'}`;
  }

  function renderLists() {
    const plansOpen = state.plans.filter((p) => !p.done).length;
    const shopOpen = state.shop.filter((x) => !x.done).length;
    const gifts = state.wishes.filter((w) => w.of !== state.viewer).length;
    const tab = (k, label, n) => `<button type="button" data-action="list" data-list="${k}" data-fk="list-${k}" aria-pressed="${ui.list === k}">${label}<b>${n}</b></button>`;
    const view = ui.list === 'shop' ? shopView() : ui.list === 'gifts' ? giftsView() : plansView();
    $('#lists').innerHTML = `
      <div class="tile-head">
        <div class="switch" role="group" aria-label="Какой список">${tab('plans', 'Планы', plansOpen)}${tab('shop', 'Покупки', shopOpen)}${tab('gifts', 'Подарки', gifts)}</div>
        ${ui.list === 'plans' ? `<button type="button" class="btn btn-main btn-plus" data-action="pick" data-fk="pick" aria-label="Что делаем сегодня?" title="Что делаем сегодня?">${icon('dice')}</button>` : ''}
      </div>
      ${view}`;
  }

  function renderFund() {
    const f = state.fund;
    const saved = f.log.reduce((s, x) => s + x.sum, 0);
    const pct = f.goal ? Math.min(100, Math.round((saved / f.goal) * 100)) : 0;
    const left = Math.max(0, f.goal - saved);
    const log = f.log.slice(-3).reverse().map((x) => `
      <li>${ava(x.by)}<span>${when(x.at)}</span><b>+${num(x.sum)}</b>
        <button type="button" class="x" data-action="del-fund" data-id="${x.id}" aria-label="Убрать взнос ${num(x.sum)} сом">${icon('x')}</button>
      </li>`).join('');
    const edit = ui.fundEdit
      ? `<form class="date-form" data-form="fund-goal">
          <input class="input" name="title" maxlength="50" required placeholder="Цель" aria-label="На что копим" value="${esc(f.title)}">
          <div class="plan-form-row">
            <input class="input" name="goal" type="number" inputmode="numeric" min="1" step="1" required placeholder="Сумма, сом" aria-label="Сколько нужно, сом" value="${f.goal}">
            <button type="submit" class="btn btn-main btn-plus" aria-label="Сохранить цель">${icon('check')}</button>
          </div>
        </form>`
      : '';
    $('#fund').innerHTML = `
      <div class="tile-head">
        <span class="badge">${icon('target')}</span>
        <h2>Копилка</h2>
        <button type="button" class="x" data-action="fund-edit" data-fk="fund-edit" aria-label="${ui.fundEdit ? 'Отмена' : 'Изменить цель'}">${icon(ui.fundEdit ? 'x' : 'pen')}</button>
      </div>
      <p class="fund-title">${esc(f.title)}</p>
      <p class="fund-sum"><b>${num(saved)}</b>${f.goal ? ` из ${num(f.goal)}` : ''} сом</p>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <p class="fund-left">${!f.goal ? 'Цель не задана' : left ? `${pct}% · осталось ${num(left)}` : 'Цель набрана'}</p>
      ${edit}
      <form class="plan-form-row" data-form="fund-add">
        <input class="input" name="sum" type="number" inputmode="numeric" min="1" step="1" required placeholder="Сумма, сом" aria-label="Сколько положили, сом">
        <button type="submit" class="btn btn-main btn-plus" aria-label="Положить в копилку">${icon('plus')}</button>
      </form>
      ${log ? `<ul class="fund-log">${log}</ul>` : ''}`;
  }

  const shot = (m) => blobUrl(m.pid);

  function renderMem() {
    const items = [...state.mems].sort((a, b) => (a.at < b.at ? 1 : -1));
    const cells = items.map((m, i) => `
      <li><button type="button" class="shot g${i % 4}" data-action="mem-open" data-id="${m.id}" data-fk="mem-${m.id}"${shot(m) ? ` style="background-image:url('${shot(m)}')"` : ''} aria-label="${esc(m.text || 'Фото')}, ${dateShort(m.at)}">
        ${shot(m) ? '' : icon('image')}
        <span class="shot-cap"><b>${esc(m.text)}</b><span>${dateShort(m.at)}</span></span>
      </button></li>`).join('');
    $('#mem').innerHTML = `
      <div class="tile-head">
        <span class="badge">${icon('image')}</span>
        <h2>Воспоминания</h2>
        <button type="button" class="btn btn-main btn-plus" data-action="mem-add" data-fk="mem-add" aria-label="Добавить фото">${icon('plus')}</button>
      </div>
      ${items.length ? `<ul class="mem-grid">${cells}</ul>` : '<p class="empty">Пусто</p>'}`;
  }

  function openMem(id) {
    const m = state.mems.find((x) => x.id === id);
    if (!m) return;
    ui.mem = id;
    $('#shot-body').innerHTML = `
      ${shot(m) ? `<img class="shot-img" src="${shot(m)}" alt="">` : `<div class="shot-blank g${state.mems.indexOf(m) % 4}">${icon('image')}</div>`}
      <form data-form="mem">
        <input class="input" name="text" maxlength="60" placeholder="Подпись" aria-label="Подпись" value="${esc(m.text)}">
        <input class="input" type="date" name="at" required aria-label="Дата" value="${m.at}">
        <div class="row">
          <button class="btn btn-main" type="submit">Сохранить</button>
          <button class="btn" type="button" data-action="mem-del">Удалить</button>
          <button class="btn" type="button" data-action="mem-close">Закрыть</button>
        </div>
      </form>`;
    $('#shot').showModal();
  }

  // карта живёт отдельно от перерисовки: меняются только метки
  let map = null;
  let mapPins = null;

  const pinIcon = (draft) => L.divIcon({ className: `pin${draft ? ' is-draft' : ''}`, html: '<i></i>', iconSize: [22, 22], iconAnchor: [11, 11] });

  function fitMap() {
    if (!map) return;
    if (!state.places.length) { map.setView([42.87, 74.59], 11); return; }
    map.fitBounds(state.places.map((p) => [p.lat, p.lng]), { padding: [34, 34], maxZoom: 12 });
  }

  function syncMap() {
    if (!window.L || lock.on || document.body.dataset.tab !== 'mem') return;
    const first = !map;
    if (first) {
      map = L.map('map', { scrollWheelZoom: false, zoomControl: false });
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      map.attributionControl.setPrefix(false);
      // плитки OpenStreetMap с французского сервера: основной из Бишкека не отвечает. В тёмной теме их затемняет CSS
      L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', { maxZoom: 18, subdomains: 'abc', attribution: '© OpenStreetMap, HOT' }).addTo(map);
      mapPins = L.layerGroup().addTo(map);
      map.on('click', (e) => {
        if (!ui.placeAdd) return;
        ui.placeDraft = { lat: e.latlng.lat, lng: e.latlng.lng };
        render();
        const input = $('[name="place-title"]');
        if (input) input.focus();
      });
    }
    mapPins.clearLayers();
    for (const p of state.places) {
      L.marker([p.lat, p.lng], { icon: pinIcon(false), title: p.title })
        .bindTooltip(esc(p.title), { direction: 'top', offset: [0, -10] })
        .addTo(mapPins);
    }
    if (ui.placeDraft) L.marker([ui.placeDraft.lat, ui.placeDraft.lng], { icon: pinIcon(true), interactive: false }).addTo(mapPins);
    map.invalidateSize();
    if (first) fitMap();
  }

  function renderPlaces() {
    const hasMap = Boolean(window.L);
    $('#places-head').innerHTML = `
      <div class="tile-head">
        <span class="badge">${icon('pin')}</span>
        <h2>Места</h2>
        ${hasMap ? `<button type="button" class="btn ${ui.placeAdd ? '' : 'btn-main '}btn-plus" data-action="place-add" data-fk="place-add" aria-label="${ui.placeAdd ? 'Отмена' : 'Добавить место'}">${icon(ui.placeAdd ? 'x' : 'plus')}</button>` : ''}
      </div>`;
    let form = '';
    if (ui.placeAdd && ui.placeDraft) {
      form = `<form class="plan-form-row" data-form="place">
          <input class="input" name="place-title" maxlength="40" required placeholder="Название" aria-label="Название места" value="${esc(ui.placeTitle)}" data-fk="place-title">
          <button type="submit" class="btn btn-main btn-plus" aria-label="Сохранить место">${icon('check')}</button>
        </form>`;
    } else if (ui.placeAdd) {
      form = `<p class="hint" role="status">${icon('pin')}Коснитесь карты</p>`;
    }
    const chips = state.places.map((p) => `
      <li class="place">
        <button type="button" class="place-go" data-action="place-go" data-id="${p.id}" data-fk="place-${p.id}">${icon('pin')}${esc(p.title)}</button>
        <button type="button" class="x" data-action="del-place" data-id="${p.id}" aria-label="Убрать место: ${esc(p.title)}">${icon('x')}</button>
      </li>`).join('');
    $('#places-body').innerHTML = `${form}${chips ? `<ul class="place-list">${chips}</ul>` : ''}`;
    const box = $('#map');
    box.hidden = !hasMap;
    box.classList.toggle('is-adding', ui.placeAdd);
    syncMap();
  }

  function renderLetters() {
    const t = today();
    const tKey = iso(t);
    const me = state.viewer;
    const items = [...state.letters].sort((a, b) => (a.open < b.open ? -1 : 1));
    const del = (l) => `<button type="button" class="x" data-action="del-letter" data-id="${l.id}" aria-label="Удалить письмо">${icon('x')}</button>`;
    const row = (l) => {
      if (l.read) {
        return `<li class="letter is-read">${msg(l.by, `${esc(l.text)}<span class="msg-time">${dateShort(l.at)}</span>`, ui.opened === l.id ? 'reveal' : '')}${del(l)}</li>`;
      }
      if (l.open <= tKey) {
        return `<li class="letter is-ready">${ava(l.by)}<span class="letter-main"><b>Пора открыть</b><span>${dateShort(l.at)}</span></span>
          <button type="button" class="btn btn-sm btn-main" data-action="letter-open" data-id="${l.id}" data-fk="letter-${l.id}">${icon('mail')}Открыть</button></li>`;
      }
      const d = parse(l.open);
      return `<li class="letter">${ava(l.by)}<span class="letter-main"><b>${dayMonth(d)} ${d.getFullYear()}</b><span>${inDays(daysBetween(t, d))}</span></span>
        <span class="letter-end">${icon('lock')}${l.by === me ? del(l) : ''}</span></li>`;
    };
    const form = ui.letterForm
      ? `<form class="date-form" data-form="letter">
          <textarea class="input area" name="letter" rows="3" maxlength="600" required placeholder="Письмо" aria-label="Письмо" data-fk="letter">${esc(ui.letterDraft)}</textarea>
          <div class="plan-form-row">
            <input class="input" type="date" name="open" required min="${iso(addDays(t, 1))}" aria-label="Когда открыть" value="${esc(ui.letterDate)}" data-fk="letter-date">
            <button type="submit" class="btn btn-main">${icon('lock')}Запечатать</button>
          </div>
        </form>`
      : '';
    $('#letters').innerHTML = `
      <div class="tile-head">
        <span class="badge">${icon('mail')}</span>
        <h2>Письма</h2>
        <button type="button" class="btn ${ui.letterForm ? '' : 'btn-main '}btn-plus" data-action="letter-form" data-fk="letter-form" aria-label="${ui.letterForm ? 'Отмена' : 'Написать письмо'}">${icon(ui.letterForm ? 'x' : 'plus')}</button>
      </div>
      ${form}
      ${items.length ? `<ul class="letter-list">${items.map(row).join('')}</ul>` : '<p class="empty">Пусто</p>'}`;
  }

  function renderPast() {
    const todayKey = iso(today());
    const keys = Object.keys(state.days)
      .filter((k) => k < todayKey && (state.days[k].a[0] || state.days[k].a[1]))
      .sort().reverse();

    // показываем последние, остальные — по кнопке: за год ответов набирается сотни
    const cards = keys.slice(0, ui.pastN).map((k) => {
      const d = parse(k);
      const day = state.days[k];
      const thread = [0, 1].map((i) => (day.a[i] ? msg(i, esc(day.a[i])) : msg(i, 'Без ответа', 'is-wait'))).join('');
      return `
        <li class="card">
          <span class="chip">${dayMonth(d)}, ${WEEKDAYS[d.getDay()]}</span>
          <h3 class="card-q">${esc(day.q)}</h3>
          <div class="thread">${thread}</div>
        </li>`;
    }).join('');

    $('#past').innerHTML = `
      <h2>Ответы</h2>
      ${keys.length ? `<ul class="past-grid">${cards}</ul>` : '<p class="empty">Пусто</p>'}
      ${keys.length > ui.pastN ? '<button type="button" class="btn btn-sm past-more" data-action="past-more" data-fk="past-more">Ещё</button>' : ''}`;
  }

  function renderQuiz() {
    const me = state.viewer;
    const other = 1 - me;
    const { self, guess } = state.quiz;
    const card = (who, label, q, pos, count, done, flash) => `
      <div class="quiz-top">${ava(who)}<span>${label}</span><span class="quiz-n">${pos} / ${count}</span></div>
      <div class="bar"><i style="width:${Math.round((done / count) * 100)}%"></i></div>
      <div class="quiz-opts">${QUIZ[q].map((text, o) => {
        const state2 = !flash ? '' : o === flash.right ? 'right' : o === flash.pick ? 'wrong' : '';
        const mark = state2 === 'right' ? icon('check') : state2 === 'wrong' ? icon('x') : '';
        return `<button type="button" class="quiz-opt${state2 ? ` is-${state2}` : ''}" data-action="quiz-pick" data-q="${q}" data-o="${o}" data-fk="quiz-${o}"${flash ? ' disabled' : ''}>${esc(text)}${mark}</button>`;
      }).join('<span class="quiz-or">или</span>')}</div>`;
    const again = `<button type="button" class="btn btn-sm" data-action="quiz-reset" data-fk="quiz-reset">${icon('refresh')}Заново</button>`;

    let body;
    if (ui.quizMode === 'self') {
      const done = QUIZ.filter((_, i) => self[me][i] !== undefined).length;
      const next = QUIZ.findIndex((_, i) => self[me][i] === undefined);
      body = next === -1
        ? `<div class="quiz-end"><span class="quiz-ok">${icon('check')}</span><p class="quiz-res">Готово</p>${again}</div>`
        : card(me, 'Я выбираю', next, done + 1, QUIZ.length, done, null);
    } else {
      const pool = QUIZ.map((_, i) => i).filter((i) => self[other][i] !== undefined);
      const answered = pool.filter((i) => guess[me][i] !== undefined);
      const flash = ui.quizFlash;
      const next = flash ? flash.q : pool.find((i) => guess[me][i] === undefined);
      if (!pool.length) {
        body = `<p class="empty">Ждём ответы: ${name(other)}</p>`;
      } else if (next === undefined) {
        const score = answered.filter((i) => guess[me][i] === self[other][i]).length;
        body = `<div class="quiz-end">${ring(score / pool.length, `<b>${score}</b><span>из ${pool.length}</span>`, 'ring-quiz')}<p class="quiz-res">${ava(other)}${name(other)}</p>${again}</div>`;
      } else {
        body = card(other, `${name(other)} выберет`, next, flash ? answered.length : answered.length + 1, pool.length, answered.length, flash);
      }
    }
    const mode = (k, label) => `<button type="button" data-action="quiz-mode" data-mode="${k}" data-fk="quiz-mode-${k}" aria-pressed="${ui.quizMode === k}">${label}</button>`;
    $('#quiz').innerHTML = `
      <div class="tile-head">
        <span class="badge">${icon('game')}</span>
        <div class="switch" role="group" aria-label="Режим игры">${mode('guess', 'Угадай')}${mode('self', 'О себе')}</div>
      </div>
      ${body}`;
  }

  function renderIdeas() {
    const chip = (group, value, label, on) => `<button type="button" class="filter" data-action="idea-${group}" data-v="${value}" data-fk="idea-${group}-${value}" aria-pressed="${on}">${label}</button>`;
    const idea = ui.idea === null ? null : IDEAS[ui.idea];
    let result = '';
    if (idea) {
      result = `<div class="pick" role="status">
          <p class="pick-label">${icon('sparkles')}${BUDGETS[idea[1]]} · ${WHERE[idea[2]]}</p>
          <p class="pick-title" id="idea-title">${esc(idea[0])}</p>
          <div class="pick-actions">
            <button type="button" class="btn btn-sm" data-action="idea-roll" data-fk="idea-roll">${icon('refresh')}Ещё</button>
            <button type="button" class="btn btn-sm btn-main" data-action="idea-plan" data-fk="idea-plan"${ui.ideaAdded ? ' disabled' : ''}>${icon(ui.ideaAdded ? 'check' : 'plus')}${ui.ideaAdded ? 'В планах' : 'В планы'}</button>
          </div>
        </div>`;
    } else {
      result = `${ui.ideaNone ? '<p class="empty">Ничего не нашлось</p>' : ''}
        <button type="button" class="btn btn-main idea-go" data-action="idea-roll" data-fk="idea-roll">${icon('dice')}Подобрать</button>`;
    }
    $('#ideas').innerHTML = `
      <div class="tile-head"><span class="badge">${icon('sparkles')}</span><h2>Свидание</h2></div>
      <div class="filters idea-f" role="group" aria-label="Бюджет">${BUDGETS.map((b, i) => chip('budget', i, b, ui.ideaBudget === i)).join('')}</div>
      <div class="filters idea-f" role="group" aria-label="Где">${Object.entries(WHERE).map(([k, l]) => chip('where', k, l, ui.ideaWhere === k)).join('')}</div>
      ${result}`;
  }

  function renderNav() {
    const tab = document.body.dataset.tab;
    const tabs = [['home', 'Главная', 'home'], ['lists', 'Списки', 'list'], ['mem', 'Память', 'image'], ['play', 'Игры', 'game']];
    if (sync.on) tabs.push(['chat', 'Чат', 'message']);
    const fresh = tab === 'chat' ? 0 : chatUnread();
    $('#nav').innerHTML = tabs
      .map(([k, label, ic]) => `<button type="button" data-action="tab" data-tab="${k}" data-fk="tab-${k}" aria-current="${tab === k}">${icon(ic)}${label}${k === 'chat' && fresh ? `<i class="nav-dot"></i><span class="sr">, новых: ${fresh}</span>` : ''}</button>`).join('');
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = state.theme === 'dark' ? '#0C0A14' : '#F3EEFA';
  }

  function render() {
    applyTheme();
    if (lock.on) return;
    const active = document.activeElement;
    const fk = active && active.dataset ? active.dataset.fk : null;
    const events = upcoming();
    ui.todayKey = iso(today());
    if (document.body.dataset.tab === 'chat' && !sync.on) document.body.dataset.tab = 'home';
    renderTop();
    setTopH();
    renderHero(events);
    renderQuestion();
    renderNotes();
    renderSoon(events);
    renderLists();
    renderFund();
    renderMem();
    renderPlaces();
    renderLetters();
    renderPast();
    renderQuiz();
    renderIdeas();
    chatSeen();
    renderChat();
    renderNav();
    if ($('#settings').open) renderPairBox();
    ui.revealed = false;
    ui.opened = null;
    if (fk) {
      const el = document.querySelector(`[data-fk="${fk}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }

  if (moved.size) {
    Promise.all([...moved].map(([id, data]) => idbPut(id, data))).then(() => { saveLocal(); moved.clear(); }).catch(() => {});
  }

  // высота шапки нужна чату: он занимает экран от шапки до нижней панели
  function setTopH() {
    const h = $('#top').getBoundingClientRect().height;
    if (h) document.documentElement.style.setProperty('--top-h', `${Math.ceil(h)}px`);
  }

  let renderQueued = false;
  function renderLater() {
    if (renderQueued) return;
    renderQueued = true;
    setTimeout(() => { renderQueued = false; render(); }, 30);
  }

  // ---------- общие данные ----------
  // Записи двух телефонов лежат в общем хранилище (Firestore). Перед отправкой каждая запись
  // шифруется ключом из общего кода, поэтому в хранилище виден только шифр.
  // Запись разбита на мелкие «документы»: два телефона меняют разное и не затирают друг друга.

  function toDocs(s) {
    const d = {};
    const put = (id, v) => { d[id] = JSON.stringify(v); };
    put('profile', { names: s.names, start: s.start, photoId: s.photoId || null });
    put('fund', { title: s.fund.title, goal: s.fund.goal });
    for (const x of s.dates) put(`date:${x.id}`, x);
    for (const x of s.plans) put(`plan:${x.id}`, x);
    for (const x of s.shop) put(`shop:${x.id}`, x);
    for (const x of s.fund.log) put(`flog:${x.id}`, x);
    for (const x of s.mems) put(`mem:${x.id}`, x);
    for (const x of s.places) put(`place:${x.id}`, x);
    for (const x of s.letters) put(`letter:${x.id}`, x);
    for (const x of s.wishes) put(`wish:${x.id}`, x);
    for (const [key, day] of Object.entries(s.days)) {
      day.a.forEach((text, who) => { if (text) put(`ans:${key}:${who}`, { q: day.q, text }); });
    }
    s.notes.forEach((n, who) => { if (n) put(`note:${who}`, n); });
    [0, 1].forEach((who) => {
      put(`quiz:self:${who}`, s.quiz.self[who] || {});
      put(`quiz:guess:${who}`, s.quiz.guess[who] || {});
      if (s.read && s.read[who]) put(`read:${who}`, s.read[who]);
    });
    return d;
  }

  function fromDocs(d, local) {
    const get = (id) => (d[id] ? JSON.parse(d[id]) : null);
    const list = (prefix) => Object.keys(d).filter((k) => k.startsWith(prefix)).map((k) => JSON.parse(d[k]));
    const asc = (a, b) => (a.ts || 0) - (b.ts || 0);
    const desc = (a, b) => (b.ts || 0) - (a.ts || 0);
    const profile = get('profile') || { names: local.names, start: local.start, photoId: local.photoId || null };
    const fund = get('fund') || { title: local.fund.title, goal: local.fund.goal };
    const days = {};
    for (const k of Object.keys(d)) {
      if (!k.startsWith('ans:')) continue;
      const [, key, who] = k.split(':');
      const v = JSON.parse(d[k]);
      if (!days[key]) days[key] = { q: v.q, a: [null, null] };
      days[key].a[Number(who)] = v.text;
    }
    return {
      v: 2,
      clean: 1,
      names: profile.names,
      start: profile.start,
      viewer: local.viewer,
      theme: local.theme,
      photoId: profile.photoId || null,
      dates: list('date:').sort(asc),
      plans: list('plan:').sort(desc),
      days,
      pick: local.pick,
      notes: [get('note:0'), get('note:1')],
      shop: list('shop:').sort(desc),
      fund: { title: fund.title, goal: fund.goal, log: list('flog:').sort(asc) },
      mems: list('mem:').sort(asc),
      places: list('place:').sort(asc),
      letters: list('letter:').sort(asc),
      wishes: list('wish:').sort(asc),
      read: [get('read:0') || 0, get('read:1') || 0],
      quiz: {
        self: [get('quiz:self:0') || {}, get('quiz:self:1') || {}],
        guess: [get('quiz:guess:0') || {}, get('quiz:guess:1') || {}],
      },
    };
  }

  const sync = {
    on: false, ready: false, live: false, full: false, starting: false, mode: '', error: '',
    code: '', me: 0, gen: 0,
    fs: null, db: null, key: null, space: '', unsub: null, settle: null, timer: 0,
    shadow: {}, // что, по нашим сведениям, лежит в хранилище: документ → текст
    unsent: new Set(), // изменено здесь, а хранилище ещё не подтвердило; переживает перезапуск
    seq: new Map(), // документ → номер последней отправки
    chain: Promise.resolve(), out: Promise.resolve(),
  };

  const utf8 = new TextEncoder();
  const fromUtf8 = new TextDecoder();
  const b64ToBytes = (b64) => Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
  function bytesToB64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }

  function syncSaved() {
    try {
      const s = JSON.parse(localStorage.getItem(SYNC_KEY));
      return s && typeof s.code === 'string' && s.code.length === CODE_LEN ? s : null;
    } catch (e) { return null; }
  }
  function syncPersist() {
    // пока подключение не состоялось, ничего не запоминаем: недоделанная пара не должна пережить перезапуск
    if (!sync.on || (!sync.ready && sync.mode !== 'resume')) return;
    try { localStorage.setItem(SYNC_KEY, JSON.stringify({ code: sync.code, me: sync.me, unsent: [...sync.unsent] })); } catch (e) { /* не страшно */ }
  }

  function newCode() {
    let out = '';
    while (out.length < CODE_LEN) {
      for (const b of crypto.getRandomValues(new Uint8Array(32))) {
        // 240 делится на 30 без остатка: так все буквы выпадают одинаково часто
        if (b < 240 && out.length < CODE_LEN) out += CODE_ABC[b % CODE_ABC.length];
      }
    }
    return out;
  }
  function cleanCode(raw) {
    const m = /join=([^&\s]+)/.exec(raw);
    return (m ? m[1] : raw).toUpperCase().split('').filter((ch) => CODE_ABC.includes(ch)).join('');
  }
  const codeView = (code) => code.replace(/(.{5})(?=.)/g, '$1-');
  const inviteLink = () => `${location.origin}${location.pathname}#join=${sync.code}&as=${1 - sync.me}`;

  // из общего кода получаем и ключ шифра, и адрес общей папки; одно из другого не вычислить
  async function deriveKeys(code) {
    const base = await crypto.subtle.importKey('raw', utf8.encode(code), 'HKDF', false, ['deriveKey', 'deriveBits']);
    const params = (info) => ({ name: 'HKDF', hash: 'SHA-256', salt: utf8.encode('vdvoem-v1'), info: utf8.encode(info) });
    const key = await crypto.subtle.deriveKey(params('records'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits(params('space'), base, 128));
    return { key, space: [...bits].map((b) => b.toString(16).padStart(2, '0')).join('') };
  }

  // имя документа вшито в шифр: подменить одну запись другой нельзя
  async function seal(bytes, id) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8.encode(id) }, sync.key, bytes));
    return { iv: sync.fs.Bytes.fromUint8Array(iv), c: sync.fs.Bytes.fromUint8Array(c), t: sync.fs.serverTimestamp() };
  }
  async function unseal(data, id) {
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.iv.toUint8Array(), additionalData: utf8.encode(id) }, sync.key, data.c.toUint8Array()));
  }

  let sdkP = null;
  function loadSdk() {
    if (!sdkP) {
      sdkP = Promise.all([import(`${FB_SDK}/firebase-app.js`), import(`${FB_SDK}/firebase-firestore.js`)])
        .then(([app, fs]) => {
          const a = app.initializeApp(FIREBASE);
          let db;
          try {
            db = fs.initializeFirestore(a, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
          } catch (e) {
            db = fs.getFirestore(a);
          }
          return { fs, db };
        })
        .catch((e) => { sdkP = null; throw e; });
    }
    return sdkP;
  }

  function syncFail(err, gen) {
    if (gen !== undefined && gen !== sync.gen) return;
    sync.error = String((err && (err.code || err.message)) || err);
    sync.starting = false;
    console.warn('Общие данные:', sync.error);
    clearTimeout(sync.timer);
    if (sync.settle) { sync.settle.reject(err); sync.settle = null; }
    renderLater();
  }

  function syncStop(forget) {
    if (sync.unsub) sync.unsub();
    chatStop();
    clearTimeout(sync.timer);
    sync.gen += 1;
    Object.assign(sync, { on: false, ready: false, live: false, full: false, starting: false, error: '', unsub: null, settle: null, shadow: {}, seq: new Map() });
    if (forget) {
      sync.unsent = new Set();
      try { localStorage.removeItem(SYNC_KEY); } catch (e) { /* не страшно */ }
    }
  }

  // mode: resume — телефон уже подключён; create — новый общий код; join — подключение по коду
  function syncStart(mode) {
    if (sync.unsub) sync.unsub();
    chatStop();
    clearTimeout(sync.timer);
    sync.gen += 1;
    const gen = sync.gen;
    Object.assign(sync, {
      on: true, ready: false, live: false, full: false, starting: true, mode, error: '', unsub: null,
      shadow: mode === 'resume' ? toDocs(state) : {},
    });
    return new Promise((resolve, reject) => {
      sync.settle = { resolve, reject };
      if (mode !== 'resume') sync.timer = setTimeout(() => syncFail(new Error('timeout'), gen), 25000);
      (async () => {
        const { key, space } = await deriveKeys(sync.code);
        const { fs, db } = await loadSdk();
        if (gen !== sync.gen) return;
        Object.assign(sync, { key, space, fs, db });
        sync.unsub = fs.onSnapshot(
          fs.collection(db, 'spaces', space, 'items'),
          { includeMetadataChanges: true },
          (snap) => { sync.chain = sync.chain.then(() => onSnap(snap, gen)).catch((e) => syncFail(e, gen)); },
          (err) => { if (gen === sync.gen) sync.unsub = null; syncFail(err, gen); },
        );
        sync.starting = false;
      })().catch((e) => syncFail(e, gen));
    });
  }

  async function readAll(snap) {
    const out = {};
    await Promise.all(snap.docs.map(async (d) => {
      try { out[d.id] = fromUtf8.decode(await unseal(d.data(), d.id)); } catch (e) { /* чужая или битая запись — пропускаем */ }
    }));
    return out;
  }

  const busy = (id) => sync.unsent.has(id);

  function adopt() {
    state = fromDocs(sync.shadow, state);
    state.viewer = sync.me;
    saveLocal();
    renderLater();
  }

  // всё, что есть на этом телефоне, — в хранилище
  function pushAll() {
    sync.shadow = {};
    syncPush();
    [state.photoId, ...state.mems.map((m) => m.pid)].filter(Boolean).forEach((id) => { pushBlob(id); });
  }

  // полная сверка: что изменилось и что удалили, пока этого телефона не было на связи
  function mergeFull(remote, withDeletes) {
    // хранилище ответило, а общей папки в нём нет — ничего здесь не стираем, наполняем её заново
    if (withDeletes && !remote.profile) { pushAll(); return; }
    let changed = false;
    for (const id of Object.keys(remote)) {
      if (busy(id) || remote[id] === sync.shadow[id]) continue;
      sync.shadow[id] = remote[id];
      changed = true;
    }
    if (withDeletes) {
      for (const id of Object.keys(sync.shadow)) {
        if (id in remote || busy(id)) continue;
        delete sync.shadow[id];
        changed = true;
      }
    }
    if (changed) adopt();
  }

  async function mergeChanges(changes, gen) {
    let changed = false;
    for (const ch of changes) {
      const id = ch.doc.id;
      if (busy(id)) continue;
      if (ch.type === 'removed') {
        if (id in sync.shadow) { delete sync.shadow[id]; changed = true; }
        continue;
      }
      let json;
      try { json = fromUtf8.decode(await unseal(ch.doc.data(), id)); } catch (e) { continue; }
      if (gen !== sync.gen) return;
      if (busy(id) || json === sync.shadow[id]) continue;
      sync.shadow[id] = json;
      changed = true;
    }
    if (changed) adopt();
  }

  async function onSnap(snap, gen) {
    if (gen !== sync.gen) return;
    const fromServer = !snap.metadata.fromCache;
    if (!sync.ready) {
      // новый код и подключение ждут ответа сервера; подключённый телефон может начать с сохранённой копии
      if (!fromServer && (snap.empty || sync.mode !== 'resume')) return;
      const remote = await readAll(snap);
      if (gen !== sync.gen) return;
      if (sync.mode === 'join' && !remote.profile) { syncFail(new Error('no-space'), gen); return; }
      if (sync.mode === 'create' && remote.profile) sync.mode = 'join';
      if (sync.mode === 'join') {
        try { localStorage.setItem(BACKUP_KEY, JSON.stringify(state)); } catch (e) { /* не страшно */ }
        sync.shadow = remote;
        adopt();
      } else if (sync.mode === 'resume') {
        mergeFull(remote, fromServer);
      }
      sync.ready = true;
      sync.full = fromServer;
      chatListen();
      clearTimeout(sync.timer);
      if (sync.mode === 'create') pushAll(); else flushUnsent();
      if (sync.settle) { sync.settle.resolve(); sync.settle = null; }
    } else if (fromServer && !sync.full) {
      const remote = await readAll(snap);
      if (gen !== sync.gen) return;
      mergeFull(remote, true);
      sync.full = true;
    } else {
      await mergeChanges(snap.docChanges(), gen);
    }
    if (gen !== sync.gen) return;
    if (fromServer) sync.error = '';
    if (sync.live !== fromServer) {
      sync.live = fromServer;
      if (fromServer) retryBlobs();
      renderLater();
    }
  }

  // документ считается неотправленным, пока хранилище не подтвердит запись
  function track(id) {
    sync.unsent.add(id);
    const n = (sync.seq.get(id) || 0) + 1;
    sync.seq.set(id, n);
    syncPersist();
    return n;
  }
  function acked(id, n, gen) {
    if (gen !== sync.gen || sync.seq.get(id) !== n) return;
    sync.unsent.delete(id);
    syncPersist();
  }

  function send(id, json) {
    const n = track(id);
    if (!sync.ready) return;
    const gen = sync.gen;
    sync.out = sync.out.then(async () => {
      if (gen !== sync.gen) return;
      try {
        const ref = sync.fs.doc(sync.db, 'spaces', sync.space, 'items', id);
        const done = json === null ? sync.fs.deleteDoc(ref) : sync.fs.setDoc(ref, await seal(utf8.encode(json), id));
        done.then(() => acked(id, n, gen), (e) => syncFail(e, gen));
      } catch (e) {
        syncFail(e, gen);
      }
    });
  }

  // после каждого изменения: отправляем только то, что отличается от хранилища
  function syncPush() {
    if (!sync.on) return;
    const docs = toDocs(state);
    for (const id of Object.keys(docs)) {
      if (docs[id] === sync.shadow[id]) continue;
      sync.shadow[id] = docs[id];
      send(id, docs[id]);
    }
    for (const id of Object.keys(sync.shadow)) {
      if (id in docs) continue;
      delete sync.shadow[id];
      send(id, null);
    }
  }

  function flushUnsent() {
    const ids = [...sync.unsent];
    if (!ids.length) return;
    const docs = toDocs(state);
    for (const id of ids) {
      if (id.startsWith('blob:')) pushBlob(id.slice(5));
      else if (id.startsWith('blobdel:')) dropRemoteBlob(id.slice(8));
      else {
        const json = id in docs ? docs[id] : null;
        if (json === null) delete sync.shadow[id]; else sync.shadow[id] = json;
        send(id, json);
      }
    }
  }

  const blobRef = (id) => sync.fs.doc(sync.db, 'spaces', sync.space, 'blobs', id);

  async function pushBlob(id) {
    if (!sync.on) return;
    const key = `blob:${id}`;
    const n = track(key);
    if (!sync.ready) return;
    const gen = sync.gen;
    try {
      const url = moved.get(id) || await idbGet(id);
      if (gen !== sync.gen) return;
      if (!url) { acked(key, n, gen); return; }
      const data = await seal(b64ToBytes(url.slice(url.indexOf(',') + 1)), key);
      sync.fs.setDoc(blobRef(id), data).then(() => acked(key, n, gen), (e) => syncFail(e, gen));
    } catch (e) {
      syncFail(e, gen);
    }
  }

  function dropRemoteBlob(id) {
    if (!sync.on) return;
    const key = `blobdel:${id}`;
    sync.unsent.delete(`blob:${id}`);
    const n = track(key);
    if (!sync.ready) return;
    const gen = sync.gen;
    sync.fs.deleteDoc(blobRef(id)).then(() => acked(key, n, gen), (e) => syncFail(e, gen));
  }

  async function fetchBlob(id) {
    if (!sync.on || !sync.ready) return null;
    try {
      const snap = await sync.fs.getDoc(blobRef(id));
      if (!snap.exists()) return null;
      return `data:image/jpeg;base64,${bytesToB64(await unseal(snap.data(), `blob:${id}`))}`;
    } catch (e) {
      return null;
    }
  }

  // ---------- переписка ----------
  // Сообщения лежат отдельно от записей и тоже шифром. Телефон держит на связи только последние,
  // более ранние подгружаются кнопкой «Раньше». «Прочитано» — запись read:кто в общих данных.

  const CHAT_PAGE = 60;
  const CHAT_MAX = 1200;
  const chat = {
    list: [], limit: CHAT_PAGE, more: false, unsub: null, gen: 0,
    cache: new Map(), // расшифрованные сообщения: номер → запись
    html: null, first: '', stick: true, chain: Promise.resolve(),
  };

  const chatCol = () => sync.fs.collection(sync.db, 'spaces', sync.space, 'chat');
  const chatBottom = () => window.scrollTo(0, document.documentElement.scrollHeight);

  function chatStop() {
    if (chat.unsub) chat.unsub();
    chat.gen += 1;
    Object.assign(chat, { list: [], limit: CHAT_PAGE, more: false, unsub: null, cache: new Map(), stick: true });
  }

  function chatListen() {
    if (!sync.on || !sync.ready) return;
    if (chat.unsub) chat.unsub();
    chat.gen += 1;
    const gen = chat.gen;
    const { fs } = sync;
    chat.unsub = fs.onSnapshot(
      fs.query(chatCol(), fs.orderBy('t', 'desc'), fs.limit(chat.limit)),
      { includeMetadataChanges: true },
      (snap) => { chat.chain = chat.chain.then(() => chatSnap(snap, gen)).catch(() => {}); },
      (err) => { if (gen === chat.gen) chat.unsub = null; console.warn('Чат:', err && (err.code || err.message)); },
    );
  }

  async function chatSnap(snap, gen) {
    if (gen !== chat.gen) return;
    const list = [];
    for (const d of snap.docs) {
      let m = chat.cache.get(d.id);
      if (!m) {
        try {
          const v = JSON.parse(fromUtf8.decode(await unseal(d.data(), `chat:${d.id}`)));
          m = { id: d.id, by: v.by === 1 ? 1 : 0, text: String(v.text || ''), ts: Number(v.ts) || 0 };
        } catch (e) {
          continue; // чужая или битая запись
        }
        if (gen !== chat.gen) return;
        chat.cache.set(d.id, m);
      }
      const t = d.data({ serverTimestamps: 'estimate' }).t;
      list.push({ ...m, t: t && t.toMillis ? t.toMillis() : m.ts, wait: d.metadata.hasPendingWrites });
    }
    chat.list = list.reverse();
    chat.more = snap.size >= chat.limit && chat.limit < CHAT_MAX;
    chatSeen();
    renderChat();
    renderNav();
  }

  // без связи сообщение ждёт в телефоне и уходит само, когда связь вернётся
  function chatSend(text) {
    if (!sync.on || !sync.ready) return false;
    const id = uid() + uid();
    const gen = sync.gen;
    chat.stick = true;
    seal(utf8.encode(JSON.stringify({ by: sync.me, text, ts: Date.now() })), `chat:${id}`)
      .then((data) => (gen === sync.gen ? sync.fs.setDoc(sync.fs.doc(chatCol(), id), data) : null))
      .catch((e) => console.warn('Чат:', e && (e.code || e.message)));
    return true;
  }

  function chatUnread() {
    if (!sync.on) return 0;
    const seen = (state.read || [])[sync.me] || 0;
    return chat.list.filter((m) => m.by !== sync.me && !m.wait && m.t > seen).length;
  }

  // чат открыт на экране — всё полученное считается прочитанным
  function chatSeen() {
    if (!sync.on || lock.on || document.hidden || document.body.dataset.tab !== 'chat') return;
    let top = 0;
    for (const m of chat.list) {
      if (m.by !== sync.me && !m.wait && m.t > top) top = m.t;
    }
    if (!Array.isArray(state.read)) state.read = [0, 0];
    if (top > (state.read[sync.me] || 0)) { state.read[sync.me] = top; save(); }
  }

  const clock = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  function chatDay(ms) {
    const d = new Date(ms);
    const ago = daysBetween(new Date(d.getFullYear(), d.getMonth(), d.getDate()), today());
    if (ago === 0) return 'Сегодня';
    if (ago === 1) return 'Вчера';
    return `${dayMonth(d)}${d.getFullYear() === today().getFullYear() ? '' : ` ${d.getFullYear()}`}`;
  }

  function renderChat() {
    const me = sync.me;
    const seenTo = (state.read || [])[1 - me] || 0;
    let html = '';
    if (sync.on) {
      let day = '';
      if (chat.more) html += '<button type="button" class="btn btn-sm chat-more" data-action="chat-more">Раньше</button>';
      for (const m of chat.list) {
        const at = m.ts || m.t;
        const key = iso(new Date(at));
        if (key !== day) { day = key; html += `<p class="chat-day">${chatDay(at)}</p>`; }
        const mine = m.by === me;
        let mark = '';
        if (mine && m.wait) mark = `${icon('clock')}<span class="sr">отправляется</span>`;
        else if (mine && m.t <= seenTo) mark = `${icon('checks', 'is-seen')}<span class="sr">прочитано</span>`;
        else if (mine) mark = `${icon('check')}<span class="sr">отправлено</span>`;
        html += `<div class="msg p${m.by}${mine ? ' mine' : ''}"><div class="bubble"><span class="chat-text">${esc(m.text)}</span><span class="msg-time">${clock(at)}${mark}</span></div></div>`;
      }
      if (!chat.list.length) html = '<p class="empty chat-empty">Пусто</p>';
    }
    if (html === chat.html) return;
    const root = document.documentElement;
    const shown = document.body.dataset.tab === 'chat' && !lock.on;
    const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 120;
    const before = root.scrollHeight;
    const first = chat.first;
    $('#chat-list').innerHTML = html;
    chat.html = html;
    chat.first = chat.list.length ? chat.list[0].id : '';
    if (!shown) return;
    // новое сообщение — показываем низ; подгрузили ранние — остаёмся на том же месте
    if (chat.stick || atEnd) { chat.stick = false; chatBottom(); } else if (first && chat.first !== first) window.scrollBy(0, root.scrollHeight - before);
  }

  // ---------- подключение второго телефона ----------

  function renderPairBox() {
    const box = $('#pair-box');
    if (!FIREBASE.projectId) { box.innerHTML = ''; return; }
    box.innerHTML = sync.on
      ? `<p class="pair-state${sync.live ? '' : ' is-off'}">${icon('link')}${sync.live ? 'Общие данные включены' : 'Нет связи'}</p>
         <code class="pair-code">${codeView(sync.code)}</code>
         <div class="row">
           <button class="btn btn-sm btn-main" type="button" data-action="pair-share">${icon('share')}Пригласить</button>
           <button class="btn btn-sm" type="button" data-action="pair-off">Отключить</button>
         </div>`
      : `<div class="row">
           <button class="btn btn-sm btn-main" type="button" data-action="pair-create">${icon('link')}Общие данные</button>
           <button class="btn btn-sm" type="button" data-action="pair-join">У меня есть код</button>
         </div>`;
  }

  function renderPair() {
    const p = ui.pair;
    if (!p) return;
    if (p.step === 'done') {
      $('#pair-body').innerHTML = `
        <div class="pair-form">
          <h2>Готово</h2>
          <p class="pair-note">Общий код. Сохраните его: без него записи не открыть</p>
          <code class="pair-code">${codeView(sync.code)}</code>
          <div class="row">
            <button class="btn btn-main" type="button" data-action="pair-share">${icon('share')}Пригласить</button>
            <button class="btn" type="button" data-action="pair-close">Закрыть</button>
          </div>
        </div>`;
      return;
    }
    const join = p.step === 'join';
    const who = [0, 1].map((i) => `<button type="button" data-action="pair-me" data-i="${i}" aria-pressed="${p.me === i}">${ava(i)}${name(i)}</button>`).join('');
    $('#pair-body').innerHTML = `
      <form class="pair-form" data-form="pair">
        <h2>${join ? 'Подключиться' : 'Общие данные'}</h2>
        ${join ? `<input class="input pair-input" name="pair-code" autocomplete="off" autocapitalize="characters" spellcheck="false" required placeholder="Общий код" aria-label="Общий код" value="${esc(p.code)}">` : ''}
        <p class="pair-note">Чей это телефон</p>
        <div class="pair-who" role="group" aria-label="Чей это телефон">${who}</div>
        ${join ? '<p class="pair-note">Записи на этом телефоне заменятся общими</p>' : ''}
        ${p.msg ? `<p class="pair-err" role="alert">${esc(p.msg)}</p>` : ''}
        <div class="row">
          <button class="btn btn-main" type="submit"${p.busy ? ' disabled' : ''}>${p.busy ? 'Подключаем…' : join ? 'Подключиться' : 'Создать'}</button>
          <button class="btn" type="button" data-action="pair-close">Отмена</button>
        </div>
      </form>`;
  }

  function openPair(step, preset) {
    ui.pair = { step, me: step === 'join' ? 1 - state.viewer : state.viewer, code: '', msg: '', busy: false, ...preset };
    renderPair();
    if ($('#settings').open) $('#settings').close();
    $('#pair').showModal();
  }

  async function pairGo() {
    const p = ui.pair;
    if (!p || p.busy || p.step === 'done') return;
    const join = p.step === 'join';
    const code = join ? cleanCode(p.code) : newCode();
    if (code.length !== CODE_LEN) { p.msg = 'Проверьте код'; renderPair(); return; }
    Object.assign(p, { busy: true, msg: '' });
    renderPair();
    Object.assign(sync, { code, me: p.me });
    try {
      await syncStart(p.step);
      state.viewer = sync.me;
      saveLocal();
      syncPersist();
      if (join) { ui.pair = null; $('#pair').close(); } else Object.assign(p, { busy: false, step: 'done' });
    } catch (e) {
      const none = e && e.message === 'no-space';
      syncStop(true);
      Object.assign(p, { busy: false, msg: none ? 'Такого кода нет. Проверьте код' : 'Нет связи. Попробуйте ещё раз' });
    }
    renderPair();
    render();
  }

  async function sharePair(btn) {
    const url = inviteLink();
    try {
      if (navigator.share) { await navigator.share({ url }); return; }
      await navigator.clipboard.writeText(url);
      btn.textContent = 'Ссылка скопирована';
    } catch (e) {
      if (!e || e.name !== 'AbortError') window.prompt('Ссылка для второго телефона', url);
    }
  }

  // приглашение приходит ссылкой: код лежит после # и на сервер сайта не уходит
  function readInvite() {
    const m = /join=([^&]+)/.exec(location.hash);
    if (!m) return;
    const as = /as=([01])/.exec(location.hash);
    ui.invite = { code: cleanCode(decodeURIComponent(m[1])), me: as ? Number(as[1]) : 1 };
    history.replaceState(null, '', location.pathname + location.search);
  }
  function openInvite() {
    if (!ui.invite || lock.on || !FIREBASE.projectId) return;
    const inv = ui.invite;
    ui.invite = null;
    if (sync.on) return;
    openPair('join', { me: inv.me, code: codeView(inv.code) });
  }

  function retrySync() {
    if (sync.on && !sync.unsub && !sync.starting) syncStart('resume').catch(() => {});
    else if (sync.on && sync.ready && !chat.unsub) chatListen();
    renderLater();
  }

  // ---------- действия ----------

  function burst() {
    if (calmMotion()) return;
    const box = document.createElement('div');
    box.className = 'burst';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 14; i += 1) {
      const h = document.createElement('i');
      h.innerHTML = icon('star', 'fill');
      h.style.setProperty('--dx', `${Math.round(Math.random() * 300 - 150)}px`);
      h.style.setProperty('--dy', `${-Math.round(120 + Math.random() * 170)}px`);
      h.style.setProperty('--rot', `${Math.round(Math.random() * 60 - 30)}deg`);
      h.style.animationDelay = `${Math.round(Math.random() * 250)}ms`;
      h.style.fontSize = `${(0.9 + Math.random() * 0.9).toFixed(2)}rem`;
      box.appendChild(h);
    }
    $('#question').appendChild(box);
    setTimeout(() => box.remove(), 2000);
  }

  // перебор вариантов перед тем, как показать выбранный
  function shuffle(el, texts, final) {
    if (!el || calmMotion() || texts.length < 2) return;
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      if (i > 8) { clearInterval(timer); el.textContent = final; return; }
      el.textContent = texts[Math.floor(Math.random() * texts.length)];
    }, 80);
  }

  function pickPlan(excludeId) {
    const pool = state.plans.filter((p) => !p.done && (ui.filter === 'all' || p.cat === ui.filter));
    if (!pool.length) { state.pick = 'none'; save(); render(); return; }
    const choices = pool.length > 1 ? pool.filter((p) => p.id !== excludeId) : pool;
    const chosen = choices[Math.floor(Math.random() * choices.length)];
    state.pick = chosen.id;
    save();
    render();
    shuffle($('#lists .pick-title'), pool.map((p) => p.text), chosen.text);
  }

  function rollIdea() {
    const pool = IDEAS.map((_, i) => i)
      .filter((i) => (ui.ideaBudget === null || IDEAS[i][1] === ui.ideaBudget) && (ui.ideaWhere === null || IDEAS[i][2] === ui.ideaWhere));
    if (!pool.length) { ui.idea = null; ui.ideaNone = true; render(); return; }
    const choices = pool.length > 1 ? pool.filter((i) => i !== ui.idea) : pool;
    const chosen = choices[Math.floor(Math.random() * choices.length)];
    Object.assign(ui, { idea: chosen, ideaNone: false, ideaAdded: false });
    render();
    shuffle($('#idea-title'), pool.map((i) => IDEAS[i][0]), IDEAS[chosen][0]);
  }

  async function shrink(file, max, quality) {
    const bmp = await createImageBitmap(file);
    let side = max;
    for (;;) {
      const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', quality);
      // одно фото должно помещаться в одну запись общего хранилища (до 1 МБ)
      if (url.length < 1200000 || side < 500) return url;
      side = Math.round(side * 0.8);
    }
  }

  async function setPhoto(file) {
    try {
      const id = uid() + uid();
      await blobSave(id, await shrink(file, 1400, 0.82));
      const before = state.photoId;
      state.photoId = id;
      save();
      if (before) blobDrop(before);
      render();
    } catch (e) {
      alert('Не получилось сохранить это фото');
    }
  }

  async function addMem(file) {
    try {
      const pid = uid() + uid();
      await blobSave(pid, await shrink(file, 1000, 0.76));
      const m = { id: uid(), pid, text: '', at: iso(today()), by: state.viewer, ts: Date.now() };
      state.mems.push(m);
      save();
      render();
      openMem(m.id);
    } catch (e) {
      alert('Не получилось сохранить это фото');
    }
  }

  function openSettings() {
    const f = $('#settings-form');
    f.elements.n0.value = state.names[0];
    f.elements.n1.value = state.names[1];
    f.elements.start.value = state.start;
    $('#photo-remove').hidden = !state.photoId;
    renderBioBtn();
    renderPairBox();
    $('#settings').showModal();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const id = el.dataset.id;
    const me = state.viewer;
    switch (el.dataset.action) {
      case 'key': pressKey(el.dataset.k); break;
      case 'key-back': lock.buf = lock.buf.slice(0, -1); lock.bad = false; renderLock(); break;
      case 'lock-cancel': Object.assign(lock, { on: false, buf: '', first: '', bad: false, canCancel: false }); renderLock(); render(); break;
      case 'pin-change':
        $('#settings').close();
        Object.assign(lock, { on: true, mode: pinSaved() ? 'old' : 'new', buf: '', first: '', bad: false, canCancel: true });
        renderLock();
        break;

      case 'viewer':
        if (sync.on) break;
        state.viewer = Number(el.dataset.i);
        Object.assign(ui, { draft: '', noteDraft: '', noteEdit: false, wishOf: null, wishDraft: '', wishPrice: '', quizFlash: null, letterForm: false });
        save(); render(); break;
      case 'theme': state.theme = state.theme === 'dark' ? 'light' : 'dark'; save(); render(); break;
      case 'tab':
        document.body.dataset.tab = el.dataset.tab;
        if (el.dataset.tab === 'chat') { chatSeen(); renderNav(); chatBottom(); } else { renderNav(); window.scrollTo(0, 0); }
        syncMap();
        break;
      case 'chat-more':
        chat.limit = Math.min(CHAT_MAX, chat.limit + CHAT_PAGE);
        chatListen();
        break;

      case 'list': ui.list = el.dataset.list; render(); break;
      case 'filter': ui.filter = el.dataset.cat; render(); break;
      case 'pick': pickPlan(null); break;
      case 'pick-again': pickPlan(state.pick); break;
      case 'pick-close': state.pick = null; save(); render(); break;
      case 'pick-done': {
        const p = state.plans.find((x) => x.id === state.pick);
        if (p) p.done = true;
        state.pick = null; save(); render(); break;
      }
      case 'del-plan':
        state.plans = state.plans.filter((p) => p.id !== id);
        if (state.pick === id) state.pick = null;
        save(); render(); break;
      case 'shop-clear': state.shop = state.shop.filter((x) => !x.done); save(); render(); break;
      case 'del-shop': state.shop = state.shop.filter((x) => x.id !== id); save(); render(); break;
      case 'wish-of': ui.wishOf = Number(el.dataset.i); render(); break;
      case 'wish-take': {
        const w = state.wishes.find((x) => x.id === id);
        if (w && w.of !== me) { w.taken = !w.taken; save(); render(); }
        break;
      }
      case 'del-wish': state.wishes = state.wishes.filter((x) => x.id !== id); save(); render(); break;

      case 'note-edit': ui.noteEdit = true; render(); { const t = $('#note'); if (t) t.focus(); } break;
      case 'fund-edit': ui.fundEdit = !ui.fundEdit; render(); break;
      case 'del-fund': state.fund.log = state.fund.log.filter((x) => x.id !== id); save(); render(); break;
      case 'date-form': ui.dateForm = !ui.dateForm; render(); break;
      case 'del-date': state.dates = state.dates.filter((d) => d.id !== id); save(); render(); break;

      case 'mem-add': $('#mem-input').click(); break;
      case 'mem-open': openMem(id); break;
      case 'mem-close': $('#shot').close(); break;
      case 'mem-del':
        if (confirm('Удалить воспоминание?')) {
          const gone = state.mems.find((x) => x.id === ui.mem);
          if (gone && gone.pid) blobDrop(gone.pid);
          state.mems = state.mems.filter((x) => x.id !== ui.mem);
          save(); $('#shot').close(); render();
        }
        break;
      case 'place-add': Object.assign(ui, { placeAdd: !ui.placeAdd, placeDraft: null, placeTitle: '' }); render(); break;
      case 'place-go': {
        const p = state.places.find((x) => x.id === id);
        if (map && p) map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 11), { duration: calmMotion() ? 0 : 0.6 });
        break;
      }
      case 'del-place': state.places = state.places.filter((x) => x.id !== id); save(); render(); break;
      case 'letter-form': ui.letterForm = !ui.letterForm; render(); break;
      case 'letter-open': {
        const l = state.letters.find((x) => x.id === id);
        if (l && l.open <= iso(today())) { l.read = true; ui.opened = l.id; save(); render(); }
        break;
      }
      case 'del-letter':
        if (confirm('Удалить письмо?')) { state.letters = state.letters.filter((x) => x.id !== id); save(); render(); }
        break;

      case 'quiz-mode': ui.quizMode = el.dataset.mode; ui.quizFlash = null; render(); break;
      case 'quiz-reset':
        if (ui.quizMode === 'self') state.quiz.self[me] = {}; else state.quiz.guess[me] = {};
        save(); render(); break;
      case 'quiz-pick': {
        const q = Number(el.dataset.q);
        const o = Number(el.dataset.o);
        if (ui.quizMode === 'self') { state.quiz.self[me][q] = o; save(); render(); break; }
        if (ui.quizFlash) break;
        state.quiz.guess[me][q] = o;
        save();
        ui.quizFlash = { q, pick: o, right: state.quiz.self[1 - me][q] };
        render();
        setTimeout(() => { ui.quizFlash = null; render(); }, 750);
        break;
      }
      case 'idea-budget': { const v = Number(el.dataset.v); Object.assign(ui, { ideaBudget: ui.ideaBudget === v ? null : v, idea: null, ideaNone: false }); render(); break; }
      case 'idea-where': { const v = el.dataset.v; Object.assign(ui, { ideaWhere: ui.ideaWhere === v ? null : v, idea: null, ideaNone: false }); render(); break; }
      case 'idea-roll': rollIdea(); break;
      case 'idea-plan': {
        const idea = ui.idea === null ? null : IDEAS[ui.idea];
        if (!idea || ui.ideaAdded) break;
        state.plans.unshift({ id: uid(), text: idea[0], cat: WHERE_CAT[idea[2]], by: me, done: false, ts: Date.now() });
        ui.ideaAdded = true;
        save(); render(); break;
      }

      case 'photo': $('#photo-input').click(); break;
      case 'photo-remove': if (state.photoId) blobDrop(state.photoId); state.photoId = null; save(); $('#settings').close(); render(); break;
      case 'settings': openSettings(); break;
      case 'settings-close': $('#settings').close(); break;
      case 'past-more': ui.pastN += 30; render(); break;

      case 'bio': bioUnlock(); break;
      case 'bio-toggle':
        if (bioSaved()) {
          try { localStorage.removeItem(BIO_KEY); } catch (e) { /* не страшно */ }
          renderBioBtn();
        } else {
          bioEnable().then((ok) => {
            if (ok) renderBioBtn();
            else alert('Не получилось включить. Проверьте, что на телефоне настроен вход по лицу или отпечатку.');
          });
        }
        break;

      case 'pair-create': openPair('create'); break;
      case 'pair-join': openPair('join'); break;
      case 'pair-me': if (ui.pair && !ui.pair.busy) { ui.pair.me = Number(el.dataset.i); renderPair(); } break;
      case 'pair-close': ui.pair = null; $('#pair').close(); break;
      case 'pair-share': sharePair(el); break;
      case 'pair-off':
        if (confirm('Отключить общие данные на этом телефоне? Записи останутся здесь.')) { syncStop(true); render(); }
        break;
      default:
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    const drafts = { answer: 'draft', 'plan-text': 'planDraft', 'shop-text': 'shopDraft', note: 'noteDraft', 'wish-text': 'wishDraft', 'wish-price': 'wishPrice', 'place-title': 'placeTitle', letter: 'letterDraft' };
    if (drafts[el.name]) ui[drafts[el.name]] = el.value;
    if (el.name === 'pair-code' && ui.pair) ui.pair.code = el.value;
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'photo-input' || el.id === 'mem-input') {
      if (el.files && el.files[0]) (el.id === 'photo-input' ? setPhoto : addMem)(el.files[0]);
      el.value = '';
      return;
    }
    if (el.name === 'cat') { ui.planCat = el.value; return; }
    if (el.name === 'open') { ui.letterDate = el.value; return; }
    if (el.dataset.change === 'toggle-shop') {
      const x = state.shop.find((s) => s.id === el.dataset.id);
      if (x) { x.done = el.checked; save(); render(); }
      return;
    }
    if (el.dataset.change !== 'toggle-plan') return;
    const p = state.plans.find((x) => x.id === el.dataset.id);
    if (!p) return;
    p.done = el.checked;
    if (p.done && state.pick === p.id) state.pick = null;
    save(); render();
  });

  document.addEventListener('toggle', (e) => {
    if (e.target.id === 'done') ui.doneOpen = e.target.open;
  }, true);

  document.addEventListener('keydown', (e) => {
    if (lock.on) {
      if (/^\d$/.test(e.key)) pressKey(e.key);
      else if (e.key === 'Backspace') { lock.buf = lock.buf.slice(0, -1); lock.bad = false; renderLock(); }
      else if (e.key === 'Escape' && lock.canCancel) { Object.assign(lock, { on: false, buf: '', first: '', bad: false, canCancel: false }); renderLock(); render(); }
      return;
    }
    // Enter отправляет ответ, Shift+Enter — новая строка
    // в чате так же на компьютере; на телефоне Enter — новая строка, отправляет кнопка
    const chatEnter = e.target.name === 'chat-text' && !e.isComposing && matchMedia('(pointer: fine)').matches;
    if (e.key === 'Enter' && !e.shiftKey && (e.target.name === 'answer' || e.target.name === 'note' || chatEnter)) {
      e.preventDefault();
      e.target.form.requestSubmit();
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target;
    const kind = f.id === 'settings-form' ? 'settings' : f.dataset.form;
    if (!kind) return;
    e.preventDefault();
    if (kind === 'pair') { pairGo(); return; }
    if (kind === 'chat') {
      const box = f.elements['chat-text'];
      const text = String(box.value || '').trim();
      if (text && chatSend(text)) box.value = '';
      box.focus();
      return;
    }
    const val = (field) => String(f.elements[field].value || '').trim();
    const me = state.viewer;
    let celebrate = false;

    if (kind === 'answer') {
      const text = val('answer');
      if (!text) return;
      const key = iso(today());
      if (!state.days[key]) state.days[key] = { q: questionFor(key), a: [null, null] };
      state.days[key].a[me] = text;
      ui.draft = '';
      ui.revealed = both(key);
      celebrate = ui.revealed;
    } else if (kind === 'plan') {
      const text = val('plan-text');
      if (!text) return;
      state.plans.unshift({ id: uid(), text, cat: ui.planCat, by: me, done: false, ts: Date.now() });
      ui.planDraft = '';
    } else if (kind === 'shop') {
      const text = val('shop-text');
      if (!text) return;
      state.shop.unshift({ id: uid(), text, by: me, done: false, ts: Date.now() });
      ui.shopDraft = '';
    } else if (kind === 'wish') {
      const text = val('wish-text');
      if (!text) return;
      const price = Math.round(Number(val('wish-price')));
      state.wishes.push({ id: uid(), of: me, text, price: price > 0 ? price : null, taken: false, ts: Date.now() });
      ui.wishDraft = '';
      ui.wishPrice = '';
    } else if (kind === 'note') {
      const text = val('note');
      if (!text) return;
      state.notes[me] = { text, at: iso(today()) };
      ui.noteDraft = '';
      ui.noteEdit = false;
    } else if (kind === 'fund-add') {
      const sum = Math.round(Number(val('sum')));
      if (!(sum > 0)) return;
      state.fund.log.push({ id: uid(), by: me, sum, at: iso(today()), ts: Date.now() });
    } else if (kind === 'fund-goal') {
      const title = val('title');
      const goal = Math.round(Number(val('goal')));
      if (!title || !(goal > 0)) return;
      state.fund.title = title;
      state.fund.goal = goal;
      ui.fundEdit = false;
    } else if (kind === 'date') {
      const title = val('title');
      const date = val('date');
      if (!title || !date) return;
      state.dates.push({ id: uid(), title, date, yearly: f.elements.yearly.checked, ts: Date.now() });
      ui.dateForm = false;
    } else if (kind === 'mem') {
      const m = state.mems.find((x) => x.id === ui.mem);
      if (m) {
        m.text = val('text');
        if (val('at')) m.at = val('at');
      }
      $('#shot').close();
    } else if (kind === 'place') {
      const title = val('place-title');
      if (!title || !ui.placeDraft) return;
      state.places.push({ id: uid(), title, lat: ui.placeDraft.lat, lng: ui.placeDraft.lng, ts: Date.now() });
      Object.assign(ui, { placeAdd: false, placeDraft: null, placeTitle: '' });
    } else if (kind === 'letter') {
      const text = val('letter');
      const open = val('open');
      if (!text || !open || open <= iso(today())) return;
      state.letters.push({ id: uid(), by: me, text, at: iso(today()), open, read: false, ts: Date.now() });
      Object.assign(ui, { letterForm: false, letterDraft: '', letterDate: '' });
    } else if (kind === 'settings') {
      state.names = [val('n0') || 'Он', val('n1') || 'Она'];
      if (val('start')) state.start = val('start');
      $('#settings').close();
    }
    save();
    render();
    if (celebrate) burst();
  });

  // свернули надолго — при возврате снова спрашиваем код
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!lock.on && hiddenAt && Date.now() - hiddenAt > RELOCK_MS && pinSaved()) lockNow();
    retrySync();
  });
  window.addEventListener('online', retrySync);
  window.addEventListener('resize', setTopH);

  // счётчик часов идёт сам; в полночь страница перерисовывается на новый день
  setInterval(() => {
    if (lock.on) return;
    if (iso(today()) !== ui.todayKey) { render(); return; }
    const el = $('#hours');
    if (el) el.textContent = num(hoursTogether());
  }, 30000);

  // ---------- запуск ----------

  let opened = false;
  try { opened = sessionStorage.getItem(OPEN_KEY) === '1'; } catch (e) { /* не страшно */ }
  if (!pinSaved()) Object.assign(lock, { on: true, mode: 'new' });
  else if (!opened) Object.assign(lock, { on: true, mode: 'enter' });
  readInvite();
  const savedSync = FIREBASE.projectId ? syncSaved() : null;
  if (savedSync) {
    Object.assign(sync, { code: savedSync.code, me: savedSync.me === 1 ? 1 : 0, unsent: new Set(Array.isArray(savedSync.unsent) ? savedSync.unsent : []) });
    state.viewer = sync.me;
    syncStart('resume').catch(() => {});
  }
  renderLock();
  render();
  openInvite();
  bioCheck().then(() => { if (document.visibilityState === 'visible') bioUnlock(); });

  // запасная копия страницы в телефоне: открывается сразу и без связи
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
})();
