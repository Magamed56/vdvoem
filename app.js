// Вдвоём — образец. Данные лежат в localStorage этого браузера.
(() => {
  'use strict';

  const KEY = 'couple-app-v2';
  const PIN_KEY = 'couple-app-pin';
  const OPEN_KEY = 'couple-app-open';
  const RELOCK_MS = 3 * 60 * 1000;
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
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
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

  // ---------- данные ----------

  function sample() {
    const t = today();
    const k = (n) => iso(addDays(t, -n));
    return {
      v: 2,
      names: ['Мага', 'Любимая'],
      start: '2025-08-06',
      viewer: 0,
      theme: 'dark',
      photo: null,
      dates: [
        { id: 'd1', title: 'Её день рождения', date: '2000-02-14', yearly: true },
        { id: 'd2', title: 'Его день рождения', date: '2000-05-23', yearly: true },
        { id: 'd3', title: 'Новый год вдвоём', date: '2026-12-31', yearly: true },
      ],
      plans: [
        { id: 'p1', text: 'Подняться на смотровую Боз-Бёлтёк на закате', cat: 'go', by: 1, done: false },
        { id: 'p2', text: 'Иссык-Куль на выходные, когда потеплеет', cat: 'trip', by: 0, done: false },
        { id: 'p3', text: 'Ала-Арча: дойти до водопада Ак-Сай', cat: 'trip', by: 1, done: false },
        { id: 'p4', text: 'Сходить на каток', cat: 'go', by: 0, done: false },
        { id: 'p5', text: 'Приготовить манты вместе', cat: 'home', by: 1, done: false },
        { id: 'p6', text: 'Пересмотреть «Интерстеллар»', cat: 'watch', by: 0, done: false },
        { id: 'p7', text: 'Ошский базар: специи и сухофрукты', cat: 'go', by: 1, done: false },
        { id: 'p8', text: 'Встретить рассвет у Южных ворот', cat: 'go', by: 0, done: true },
        { id: 'p9', text: 'Испечь шарлотку', cat: 'home', by: 1, done: true },
      ],
      days: {
        [k(0)]: { q: QUESTIONS[0], a: [null, 'Как мы в среду шли домой пешком и ели горячую самсу на остановке.'] },
        [k(1)]: { q: QUESTIONS[1], a: ['Та, что играла в машине по дороге на Иссык-Куль. Название не помню, а дорогу помню.', 'Любая, под которую ты поёшь мимо нот.'] },
        [k(2)]: { q: QUESTIONS[2], a: ['Бабушкины боорсоки, ещё горячие, с каймаком.', 'Мамины манты с тыквой. До сих пор никто так не умеет.'] },
        [k(3)]: { q: QUESTIONS[3], a: ['Плавать нормально, а не «по-собачьи».', 'Водить машину. И не бояться парковаться.'] },
        [k(4)]: { q: QUESTIONS[4], a: ['В Каракол, на горячие источники.', null] },
      },
      pick: null,
      ...extras(),
    };
  }

  // всё, что добавлялось позже, — отдельно, чтобы дописать и в уже сохранённые данные
  function extras() {
    const t = today();
    const k = (n) => iso(addDays(t, -n));
    const f = (n) => iso(addDays(t, n));
    return {
      notes: [null, { text: 'Не забудь шапку, на улице минус. Вечером жду с мандаринами.', at: k(0) }],
      shop: [
        { id: 's1', text: 'Мандарины', by: 1, done: false },
        { id: 's2', text: 'Молоко', by: 0, done: false },
        { id: 's3', text: 'Лепёшки', by: 1, done: false },
        { id: 's4', text: 'Чай с чабрецом', by: 1, done: false },
        { id: 's5', text: 'Яйца', by: 0, done: true },
      ],
      fund: {
        title: 'Иссык-Куль летом',
        goal: 60000,
        log: [
          { id: 'f1', by: 0, sum: 10000, at: k(20) },
          { id: 'f2', by: 1, sum: 7500, at: k(9) },
          { id: 'f3', by: 0, sum: 5000, at: k(2) },
        ],
      },
      mems: [
        { id: 'm1', src: null, text: 'Первая прогулка', at: '2025-08-06', by: 0 },
        { id: 'm2', src: null, text: 'Чолпон-Ата, закат', at: k(168), by: 1 },
        { id: 'm3', src: null, text: 'Ала-Арча', at: k(84), by: 0 },
        { id: 'm4', src: null, text: 'Первый снег', at: k(18), by: 1 },
      ],
      places: [
        { id: 'g1', title: 'Площадь Ала-Тоо', lat: 42.8764, lng: 74.6037 },
        { id: 'g2', title: 'Ала-Арча', lat: 42.5653, lng: 74.4827 },
        { id: 'g3', title: 'Чолпон-Ата', lat: 42.6494, lng: 77.0823 },
        { id: 'g4', title: 'Каракол', lat: 42.4907, lng: 78.3936 },
      ],
      letters: [
        { id: 'l1', by: 1, text: 'Пишу это осенью. Если читаешь — значит, зима уже пришла, а мы всё так же вместе. Обними меня сегодня покрепче.', at: k(40), open: k(0), read: false },
        { id: 'l2', by: 1, text: 'С Новым годом! Пусть в этом году будет море, горы и много нас.', at: k(5), open: f(26), read: false },
        { id: 'l3', by: 0, text: 'Через полгода проверим, сбылось ли всё, что мы загадали.', at: k(2), open: f(180), read: false },
      ],
      wishes: [
        { id: 'w1', of: 1, text: 'Беспроводные наушники', price: 4500, taken: false },
        { id: 'w2', of: 1, text: 'Тёплый плед', price: 1800, taken: false },
        { id: 'w3', of: 1, text: '«Маленький принц» в красивом издании', price: null, taken: false },
        { id: 'w4', of: 0, text: 'Термос для походов', price: 1500, taken: false },
        { id: 'w5', of: 0, text: 'Перчатки', price: null, taken: true },
      ],
      quiz: { self: [{}, { 0: 1, 1: 0, 2: 1, 3: 0, 4: 0, 5: 0, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 0 }], guess: [{}, {}] },
    };
  }

  function load() {
    try { localStorage.removeItem('couple-app-v1'); } catch (e) { /* не страшно */ }
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.names) && s.start && s.days && Array.isArray(s.plans) && Array.isArray(s.dates)) {
        if (s.theme !== 'light') s.theme = 'dark';
        const more = extras();
        for (const key of ['notes', 'shop', 'mems', 'places', 'letters', 'wishes']) if (!Array.isArray(s[key])) s[key] = more[key];
        if (!s.fund || !Array.isArray(s.fund.log)) s.fund = more.fund;
        if (!s.quiz || !Array.isArray(s.quiz.self) || !Array.isArray(s.quiz.guess)) s.quiz = more.quiz;
        return s;
      }
    } catch (e) { /* испорченная запись — берём пример */ }
    return sample();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }

  const freshUi = () => ({
    filter: 'all', dateForm: false, doneOpen: false, revealed: false, draft: '', planDraft: '', planCat: 'go',
    list: 'plans', shopDraft: '', noteDraft: '', noteEdit: false, fundEdit: false,
    wishOf: null, wishDraft: '', wishPrice: '',
    letterForm: false, letterDraft: '', letterDate: '', opened: null,
    placeAdd: false, placeDraft: null, placeTitle: '',
    quizMode: 'guess', quizFlash: null,
    ideaBudget: null, ideaWhere: null, idea: null, ideaNone: false, ideaAdded: false,
    mem: null,
  });

  let state = load();
  const ui = { ...freshUi(), todayKey: iso(today()) };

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
      if (y > 0) out.push({ kind: 'ann', years: y, title: `${y} ${plural(y, 'год', 'года', 'лет')} вместе`, when: ann, of: 365 });
      const round = Math.ceil(n / 100) * 100;
      out.push({ kind: 'round', round, title: `${round}-й день вместе`, when: addDays(start, round - 1), of: 100 });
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
  // Код закрывает экран от чужих глаз. Сами записи лежат в браузере открыто —
  // настоящая защита появится вместе с общим входом на сервере.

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
    box.innerHTML = `
      <div class="lock-box">
        <span class="brand-mark">${icon('heart', 'fill')}</span>
        <p class="lock-title" aria-live="polite">${title}</p>
        <div class="dots${lock.bad ? ' is-bad' : ''}" role="img" aria-label="Введено ${lock.buf.length} из 4">${[0, 1, 2, 3].map((i) => `<i${i < lock.buf.length ? ' class="on"' : ''}></i>`).join('')}</div>
        <div class="pad">
          ${keys}
          ${lock.canCancel ? `<button type="button" class="key key-ghost" data-action="lock-cancel" aria-label="Отмена">${icon('x')}</button>` : '<span></span>'}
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
  }

  function lockNow() {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    try { sessionStorage.removeItem(OPEN_KEY); } catch (e) { /* не страшно */ }
    Object.assign(lock, { on: true, mode: 'enter', buf: '', first: '', bad: false, canCancel: false });
    renderLock();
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
      <div class="brand"><span class="brand-mark">${icon('heart', 'fill')}</span><h1>Вдвоём</h1></div>
      <div class="seg" role="group" aria-label="Кто смотрит">
        ${[0, 1].map((i) => `<button type="button" data-action="viewer" data-i="${i}" data-fk="viewer${i}" aria-pressed="${state.viewer === i}" aria-label="Смотрит ${name(i)}">${ava(i)}<span class="seg-name">${name(i)}</span></button>`).join('')}
      </div>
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
    el.classList.toggle('has-photo', Boolean(state.photo));

    const head = `
      ${state.photo ? `<div class="hero-photo" style="background-image:url('${state.photo}')"></div>` : ''}
      <div class="hero-top">
        <div class="pair">${ava(0)}${ava(1)}<span class="pair-heart">${icon('heart', 'fill')}</span></div>
        <div class="pair-names"><strong>${name(0)} и ${name(1)}</strong><span>с ${dayMonth(start)} ${start.getFullYear()}</span></div>
        <button type="button" class="icon-btn" data-action="photo" data-fk="photo" aria-label="${state.photo ? 'Сменить фото' : 'Добавить фото'}">${icon('camera')}</button>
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
      <p class="big"><span class="big-num">${num(n)}</span><span class="big-word">${dayWord(n)} вместе</span></p>
      <p class="big-sub">${spanText(s)}</p>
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
      <p class="fund-sum"><b>${num(saved)}</b> из ${num(f.goal)} сом</p>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <p class="fund-left">${left ? `${pct}% · осталось ${num(left)}` : 'Цель набрана'}</p>
      ${edit}
      <form class="plan-form-row" data-form="fund-add">
        <input class="input" name="sum" type="number" inputmode="numeric" min="1" step="1" required placeholder="Сумма, сом" aria-label="Сколько положили, сом">
        <button type="submit" class="btn btn-main btn-plus" aria-label="Положить в копилку">${icon('plus')}</button>
      </form>
      ${log ? `<ul class="fund-log">${log}</ul>` : ''}`;
  }

  function renderMem() {
    const items = [...state.mems].sort((a, b) => (a.at < b.at ? 1 : -1));
    const cells = items.map((m, i) => `
      <li><button type="button" class="shot g${i % 4}" data-action="mem-open" data-id="${m.id}" data-fk="mem-${m.id}"${m.src ? ` style="background-image:url('${m.src}')"` : ''} aria-label="${esc(m.text || 'Фото')}, ${dateShort(m.at)}">
        ${m.src ? '' : icon('heart', 'fill')}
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
      ${m.src ? `<img class="shot-img" src="${m.src}" alt="">` : `<div class="shot-blank g${state.mems.indexOf(m) % 4}">${icon('heart', 'fill')}</div>`}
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

    const cards = keys.map((k) => {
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
      ${keys.length ? `<ul class="past-grid">${cards}</ul>` : '<p class="empty">Пусто</p>'}`;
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
    $('#nav').innerHTML = [['home', 'Главная', 'heart'], ['lists', 'Списки', 'list'], ['mem', 'Память', 'image'], ['play', 'Игры', 'game']]
      .map(([k, label, ic]) => `<button type="button" data-action="tab" data-tab="${k}" data-fk="tab-${k}" aria-current="${tab === k}">${icon(ic)}${label}</button>`).join('');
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
    renderTop();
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
    renderNav();
    ui.revealed = false;
    ui.opened = null;
    if (fk) {
      const el = document.querySelector(`[data-fk="${fk}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }

  // ---------- действия ----------

  function burst() {
    if (calmMotion()) return;
    const box = document.createElement('div');
    box.className = 'burst';
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 14; i += 1) {
      const h = document.createElement('i');
      h.innerHTML = icon('heart', 'fill');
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
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  }

  async function setPhoto(file) {
    try {
      const before = state.photo;
      state.photo = await shrink(file, 1400, 0.82);
      if (!save()) {
        state.photo = before;
        alert('Фото не поместилось в память браузера');
      }
      render();
    } catch (e) {
      alert('Не получилось открыть это фото');
    }
  }

  async function addMem(file) {
    try {
      const m = { id: uid(), src: await shrink(file, 1000, 0.76), text: '', at: iso(today()), by: state.viewer };
      state.mems.push(m);
      if (!save()) {
        state.mems.pop();
        alert('Память браузера заполнена');
        return;
      }
      render();
      openMem(m.id);
    } catch (e) {
      alert('Не получилось открыть это фото');
    }
  }

  function openSettings() {
    const f = $('#settings-form');
    f.elements.n0.value = state.names[0];
    f.elements.n1.value = state.names[1];
    f.elements.start.value = state.start;
    $('#photo-remove').hidden = !state.photo;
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
        state.viewer = Number(el.dataset.i);
        Object.assign(ui, { draft: '', noteDraft: '', noteEdit: false, wishOf: null, wishDraft: '', wishPrice: '', quizFlash: null, letterForm: false });
        save(); render(); break;
      case 'theme': state.theme = state.theme === 'dark' ? 'light' : 'dark'; save(); render(); break;
      case 'tab':
        document.body.dataset.tab = el.dataset.tab;
        renderNav();
        window.scrollTo(0, 0);
        syncMap();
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
        state.plans.unshift({ id: uid(), text: idea[0], cat: WHERE_CAT[idea[2]], by: me, done: false });
        ui.ideaAdded = true;
        save(); render(); break;
      }

      case 'photo': $('#photo-input').click(); break;
      case 'photo-remove': state.photo = null; save(); $('#settings').close(); render(); break;
      case 'settings': openSettings(); break;
      case 'settings-close': $('#settings').close(); break;
      case 'reset':
        if (confirm('Вернуть пример? Ваши записи в этом браузере сотрутся.')) {
          const theme = state.theme;
          state = sample(); state.theme = theme;
          Object.assign(ui, freshUi());
          save(); $('#settings').close(); render();
          fitMap();
        }
        break;
      default:
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    const drafts = { answer: 'draft', 'plan-text': 'planDraft', 'shop-text': 'shopDraft', note: 'noteDraft', 'wish-text': 'wishDraft', 'wish-price': 'wishPrice', 'place-title': 'placeTitle', letter: 'letterDraft' };
    if (drafts[el.name]) ui[drafts[el.name]] = el.value;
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
    if (e.key === 'Enter' && !e.shiftKey && (e.target.name === 'answer' || e.target.name === 'note')) {
      e.preventDefault();
      e.target.form.requestSubmit();
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target;
    const kind = f.id === 'settings-form' ? 'settings' : f.dataset.form;
    if (!kind) return;
    e.preventDefault();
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
      state.plans.unshift({ id: uid(), text, cat: ui.planCat, by: me, done: false });
      ui.planDraft = '';
    } else if (kind === 'shop') {
      const text = val('shop-text');
      if (!text) return;
      state.shop.unshift({ id: uid(), text, by: me, done: false });
      ui.shopDraft = '';
    } else if (kind === 'wish') {
      const text = val('wish-text');
      if (!text) return;
      const price = Math.round(Number(val('wish-price')));
      state.wishes.push({ id: uid(), of: me, text, price: price > 0 ? price : null, taken: false });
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
      state.fund.log.push({ id: uid(), by: me, sum, at: iso(today()) });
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
      state.dates.push({ id: uid(), title, date, yearly: f.elements.yearly.checked });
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
      state.places.push({ id: uid(), title, lat: ui.placeDraft.lat, lng: ui.placeDraft.lng });
      Object.assign(ui, { placeAdd: false, placeDraft: null, placeTitle: '' });
    } else if (kind === 'letter') {
      const text = val('letter');
      const open = val('open');
      if (!text || !open || open <= iso(today())) return;
      state.letters.push({ id: uid(), by: me, text, at: iso(today()), open, read: false });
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
  });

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
  renderLock();
  render();
})();
