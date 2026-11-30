/**
 * Контент витрины «Взгляд сверху»: типы и значения по умолчанию.
 * Общий для app/ и server/ (#shared/catalog).
 *
 * Источник истины — Supabase (схема yagya), правится из /admin.
 * Массивы ниже — запасной вариант: сайт показывает их, если БД не настроена,
 * недоступна или таблица пуста. Ими же заполняется БД при первом запуске
 * (кнопка «Заполнить из сайта» в админке).
 */
export type ThemeKey = 'money' | 'health' | 'protect' | 'love' | 'spirit' | 'work'
export type TourCat = 'temples' | 'practice' | 'journey' | 'rest'
// past — уже проводили (лист ожидания), soon — ближайший выезд, dates — даты по запросу,
// individual — собираем под человека, new — программа в разработке (лист ожидания)
export type TourStatus = 'past' | 'soon' | 'dates' | 'individual' | 'new'

export interface Yagya {
  n: string // название
  god: string // божество
  cat: ThemeKey // тема (категория)
  cl: string // подпись категории
  p: string // назначение
  d: string // ближайшая дата
  pr: string // цена
}

export interface Practice {
  n: string // название
  cat: ThemeKey // тема: оттенок карточки и преднастройка опросника
  cl: string // подпись темы
  who: string // кто ведёт
  p: string // описание
  fmt: string // формат
  dur: string // длительность
  pr: string // цена
}

export interface TourProgram {
  t?: string // заголовок части маршрута (если программа из нескольких частей)
  items: string[]
}

export interface Tour {
  id: string // slug для ссылки /tury?tour=
  n: string
  sub: string // подзаголовок
  cat: TourCat
  cl: string // подпись направления
  status: TourStatus
  d: string // длительность: «11 дней», «7–21 день»; пусто — ещё не утверждена
  pr: string
  prNote?: string // от чего зависит цена
  route: string[] // остановки маршрута по порядку
  img: string // обложка
  pos: string // object-position кадра обложки
  gallery?: string[] // фото из поездки для окна «Подробнее»
  about: string[] // описание для окна «Подробнее»
  focus: string // главный акцент
  program: TourProgram[]
  note?: string // нагрузка и важные условия
}

export interface Filter { cat: string, label: string }

export const YAGYI: Yagya[] = [
  { n: 'Лакшми-ягья', god: 'Лакшми', cat: 'money', cl: 'Достаток', p: 'Благополучие, изобилие и стабильный доход.', d: '5 окт', pr: 'от 4 500 ₽' },
  { n: 'Кубера-хома', god: 'Кубера', cat: 'money', cl: 'Достаток', p: 'Приток денег и защита накоплений.', d: '11 окт', pr: 'от 4 800 ₽' },
  { n: 'Мритьюнджая-хома', god: 'Шива', cat: 'health', cl: 'Здоровье', p: 'Восстановление сил, долголетие, защита от болезней.', d: '9 окт', pr: 'от 5 200 ₽' },
  { n: 'Дханвантари-ягья', god: 'Дханвантари', cat: 'health', cl: 'Здоровье', p: 'Исцеление и крепкое тело.', d: '3 окт', pr: 'от 5 000 ₽' },
  { n: 'Хануман-хома', god: 'Хануман', cat: 'protect', cl: 'Защита', p: 'Снятие преград, смелость и внутренняя сила.', d: '29 сен', pr: 'от 4 800 ₽' },
  { n: 'Судершана-хома', god: 'Вишну', cat: 'protect', cl: 'Защита', p: 'Защита от негатива и дурного глаза.', d: '7 окт', pr: 'от 5 400 ₽' },
  { n: 'Сваямвара Парвати', god: 'Парвати', cat: 'love', cl: 'Отношения', p: 'Гармония в паре, брак и взаимопонимание.', d: '1 окт', pr: 'от 4 600 ₽' },
  { n: 'Ганапати-хома', god: 'Ганеша', cat: 'spirit', cl: 'Дух', p: 'Благое начало и устранение препятствий.', d: '28 сен', pr: 'от 3 900 ₽' },
  { n: 'Гаятри-ягья', god: 'Гаятри', cat: 'spirit', cl: 'Дух', p: 'Ясность ума и духовный рост.', d: '11 окт', pr: 'от 4 200 ₽' },
  { n: 'Сурья-ягья', god: 'Сурья', cat: 'work', cl: 'Дело', p: 'Карьера, авторитет и сила воли.', d: '6 окт', pr: 'от 4 700 ₽' }
]

// ЗАГЛУШКИ: список практик ещё не утверждён экспертами — заменить реальным (названия, формат, цены).
export const PRAKTIKI: Practice[] = [
  { n: 'Смрити-медитация', cat: 'spirit', cl: 'Подсознание', who: 'Александра', p: 'Отпустить старые обиды и внутренние блоки, вернуть спокойствие и опору внутри.', fmt: 'Онлайн, 1:1', dur: '4–6 встреч', pr: 'по запросу' },
  { n: 'Мантры планетам', cat: 'protect', cl: 'Джйотиш', who: 'Александра', p: 'Мантра-садхана по вашей карте — Юпитеру, Сатурну, Раху — чтобы смягчить трудный период.', fmt: 'Подбор по карте', dur: '40 дней', pr: 'по запросу' },
  { n: 'Сила камней', cat: 'money', cl: 'Энергия', who: 'Александра', p: 'Подбираем камни по карте и настраиваем: что носить, на какой руке и с какого дня начать.', fmt: 'Онлайн-разбор', dur: '1 встреча', pr: 'по запросу' },
  { n: 'Кундалини-йога', cat: 'work', cl: 'Тело и энергия', who: 'Татьяна', p: 'Дыхание, движение и мантра возвращают телу энергию, а уму — ясность.', fmt: 'Онлайн, группа или 1:1', dur: '8 занятий', pr: 'по запросу' },
  { n: 'Аюрведическое питание', cat: 'health', cl: 'Здоровье', who: 'Татьяна', p: 'Еда по вашей конституции и ритму дня — мягкий путь к лёгкости и крепкому телу.', fmt: 'Онлайн-консультация', dur: 'план на месяц', pr: 'по запросу' },
  { n: 'Практики для пары', cat: 'love', cl: 'Отношения', who: 'Татьяна и Александра', p: 'Смотрим совместимость по картам и даём общие практики, чтобы вернуть тепло и взаимопонимание.', fmt: 'Онлайн, вдвоём', dur: '2 встречи', pr: 'по запросу' }
]

// Программы от экспертов. ЗАГЛУШКИ, которые ждут подтверждения:
// — обложки (img/pos): у «Девяти планет» — фото из поездки, у остальных пока временные кадры;
// — длительность туров 1–3, цена «Девяти планет» («от 150»), доп. остановки «Пути к себе».
export const TURY: Tour[] = [
  {
    id: 'devyat-planet',
    n: 'Девять планет. Путь гармонии',
    sub: 'Храмовое путешествие по Тамилнаду',
    cat: 'temples',
    cl: 'Храмы и традиции',
    status: 'past',
    d: '',
    pr: 'от 150 000 ₽',
    route: ['Тамилнад', 'Храмы девяти планет', 'Океан'],
    img: '/images/trips/gopuram.webp',
    pos: '62% 30%',
    // Настоящие кадры из поездки по Тамилнаду
    gallery: [
      '/images/trips/temple-gate.webp',
      '/images/trips/group-nandi.webp',
      '/images/trips/ganesha.webp',
      '/images/trips/boulder.webp',
      '/images/trips/group-kolam.webp',
      '/images/trips/meditation-sunset.webp'
    ],
    about: [
      'Паломнический маршрут по храмам девяти планет — Солнца, Луны, Марса, Юпитера, Меркурия, Венеры, Сатурна, Раху и Кету. Знакомство с астрологической и храмовой традицией Индии.',
      'Посещение святынь, подношения и участие в пуджах становятся пространством для личного намерения, размышлений и обращения к важным жизненным вопросам.'
    ],
    focus: 'Духовные традиции, пуджи и осознанное отношение к своему жизненному пути.',
    program: [{
      items: [
        'посещение храмов девяти планет',
        'подношения и пуджи по традиции храмов',
        'знакомство с символикой и смыслом ритуалов',
        'завершение путешествия у океана'
      ]
    }]
  },
  {
    id: 'put-k-sebe',
    n: 'Путь к себе. Йога и священные горы',
    sub: 'Практическое путешествие по Гуджарату и Раджастхану',
    cat: 'practice',
    cl: 'Йога и практика',
    status: 'past',
    d: '',
    pr: 'от 150 000 ₽',
    route: ['Гирнар', 'Маунт-Абу', 'Раджастхан'],
    img: '/images/tour.jpg',
    pos: '14% 62%',
    about: [
      'Тур для тех, кто хочет не только увидеть Индию, но и уделить время собственной практике.',
      'Йога, кундалини-йога, горные восхождения и посещение священных мест соединяются в путешествие, где внимание направлено внутрь: на тело, дыхание и личный опыт.'
    ],
    focus: 'Практика и самопознание, а не количество достопримечательностей.',
    program: [{
      items: [
        'йога и кундалини-йога',
        'восхождение на Гирнар',
        'горные пейзажи Маунт-Абу и храм Даттатреи на вершине Гуру-Шикхар',
        'посещение храмов',
        'время для личной практики и отдыха'
      ]
    }],
    note: 'В программе есть подъёмы и ступени. Продолжительность и сложность пеших участков расскажем до записи.'
  },
  {
    id: 'indiya-napolnyaet',
    n: 'Индия, которая наполняет',
    sub: 'Горы, храмы и новые впечатления',
    cat: 'journey',
    cl: 'Впечатления',
    status: 'soon',
    d: '',
    pr: 'от 200 000 ₽',
    route: ['Гирнар', 'Маунт-Абу', 'Ахмедабад', 'Нашик'],
    img: '/images/tour.jpg',
    pos: '62% 60%',
    about: [
      'Насыщенное путешествие для тех, кому хочется сменить привычную обстановку, увидеть другую Индию и наполнить жизнь новыми впечатлениями. Здесь главное — дорога, горы, храмы, встречи и открытия.',
      'Это не йога-ретрит: основной акцент — на посещении мест и знакомстве с Индией. Много движения, смена пейзажей и возможность посмотреть на привычную жизнь с другой стороны.'
    ],
    focus: 'Впечатления, открытия и вдохновение.',
    program: [{
      items: [
        'Гирнар и его священные места',
        'горы и храмы Маунт-Абу',
        'Ахмедабад',
        'Нашик',
        'экскурсии и знакомство с местными традициями',
        'чтение пальмовых листьев'
      ]
    }]
  },
  {
    id: 'ayurveda',
    n: 'Аюрведа. Время восстановления',
    sub: 'Индивидуальная программа и спокойный отдых',
    cat: 'rest',
    cl: 'Восстановление',
    status: 'individual',
    d: '7–21 день',
    pr: '100–250 тыс. ₽',
    prNote: 'Зависит от продолжительности (7, 14 или 21 день) и программы сопровождения. Проживание и процедуры оплачиваются центру напрямую.',
    route: ['Прилёт', 'Центр аюрведы', 'Домой'],
    img: '/images/hero.jpg',
    pos: '78% 40%',
    about: [
      'Путешествие, в котором не нужно спешить, собирать чемодан каждые два дня и успевать на очередную экскурсию. Здесь главное — спокойный отдых, забота о себе и индивидуально подобранная программа.',
      'Проживание в одном центре, консультации врача, согласованные процедуры и время для отдыха позволяют посвятить поездку себе.'
    ],
    focus: 'Спокойный отдых и забота о себе.',
    program: [{
      items: [
        'консультация врача центра',
        'индивидуальный подбор аюрведических процедур',
        'питание по выбранной программе',
        'спокойный отдых и свободное время',
        'повторные консультации по условиям пакета'
      ]
    }]
  },
  {
    id: 'rishikesh',
    n: 'Погружение в себя',
    sub: 'Ришикеш и Харидвар — йога, дыхание и спокойный отдых',
    cat: 'practice',
    cl: 'Йога и практика',
    status: 'dates',
    d: '11 дней',
    pr: 'по запросу',
    prNote: 'Рассчитываем после выбора дат и формата программы.',
    route: ['Ришикеш', 'Харидвар'],
    img: '/images/tour.jpg',
    pos: '93% 30%',
    about: [
      'Одиннадцать дней, чтобы выйти из привычной спешки и уделить внимание себе. Это не гонка по достопримечательностям, а погружение в практику: йога, дыхательные занятия, знакомство с традициями и спокойный отдых.',
      'Будет место и для новых впечатлений — неспешных прогулок, местной кухни и отдельных достопримечательностей. Но главным останется время для практики, отдыха и собственного опыта.'
    ],
    focus: 'Не увидеть как можно больше, а глубже познакомиться с практиками и найти комфортный для себя ритм.',
    program: [{
      items: [
        'регулярные занятия йогой',
        'дыхательные практики под руководством преподавателя',
        'знакомство с духовными традициями',
        'небольшая экскурсионная программа',
        'знакомство с местной кухней',
        'свободное время и спокойный отдых'
      ]
    }]
  },
  {
    id: 'kashmir-ladakh',
    n: 'Кашмир и Ладакх. Два мира — одно путешествие',
    sub: 'Озёра, горы и пространство для новых открытий',
    cat: 'journey',
    cl: 'Впечатления',
    status: 'new',
    d: '10 дней',
    pr: 'по запросу',
    prNote: 'Рассчитываем после выбора сезона и формата сопровождения.',
    route: ['Сринагар', 'Озеро Дал', 'Лех', 'Долина Инда'],
    img: '/images/hero.jpg',
    pos: '24% 50%',
    about: [
      'Есть путешествия, которые помогают сменить не только обстановку, но и привычный взгляд на жизнь. В Кашмире — озеро Дал, лодки-шикары, сады и старые кварталы Сринагара. В Ладакхе — открытые горные пространства, долина Инда и буддийские монастыри.',
      'Не обещаем, что поездка изменит вашу жизнь. Но она может стать опытом, к которому вы будете возвращаться в памяти — и из которого начнутся новые личные открытия.'
    ],
    focus: 'Контраст пейзажей и культур, новые впечатления и возможность посмотреть на свою жизнь с другой стороны.',
    program: [
      {
        t: 'Кашмир: около пяти дней в Сринагаре',
        items: [
          'прогулка по озеру Дал на лодке-шикаре',
          'сады Шалимар-Багх и Нишат-Багх',
          'старый город, ремёсла и местная кухня',
          'отдельные святыни — с учётом правил доступа',
          'свободное время для прогулок и отдыха'
        ]
      },
      {
        t: 'Ладакх: около пяти дней в Лехе',
        items: [
          'время на адаптацию к высоте',
          'спокойное знакомство с Лехом',
          'монастыри Тиксей и Хемис',
          'поездки по долине Инда',
          'местная культура и кухня'
        ]
      }
    ],
    note: 'Ладакх — высокогорье: первые дни отводим на адаптацию к высоте.'
  }
]

// Туры — не турпродукт: продаём разработку маршрута и сопровождение практик,
// перелёт и проживание клиент покупает сам (иначе это турдеятельность по 132-ФЗ).
export const TOUR_SELF_BOOKED = 'В стоимость входят разработка маршрута и сопровождение практик в поездке. Авиабилеты, проживание, визу и страховку вы оформляете и оплачиваете самостоятельно.'

// Подпись статуса и действие кнопки: прошедшие и будущие программы — лист ожидания
export const TOUR_STATUS: Record<TourStatus, { label: string, cta: string, kind: 'tour' | 'waitlist' }> = {
  past: { label: 'Уже проводили', cta: 'Хочу в следующую группу', kind: 'waitlist' },
  soon: { label: 'Ближайший выезд', cta: 'Записаться в группу', kind: 'tour' },
  dates: { label: 'Даты по запросу', cta: 'Узнать даты', kind: 'tour' },
  individual: { label: 'Индивидуально', cta: 'Подобрать программу', kind: 'tour' },
  new: { label: 'Новая программа', cta: 'Узнать первым', kind: 'waitlist' }
}

export const YAGYA_FILTERS: Filter[] = [
  { cat: 'all', label: 'Все' },
  { cat: 'money', label: 'Достаток' },
  { cat: 'health', label: 'Здоровье' },
  { cat: 'protect', label: 'Защита' },
  { cat: 'love', label: 'Отношения' },
  { cat: 'spirit', label: 'Дух' },
  { cat: 'work', label: 'Дело' }
]

export const TOUR_FILTERS: Filter[] = [
  { cat: 'all', label: 'Все' },
  { cat: 'temples', label: 'Храмы' },
  { cat: 'practice', label: 'Практика' },
  { cat: 'journey', label: 'Впечатления' },
  { cat: 'rest', label: 'Восстановление' }
]

// Темы запроса на главной: под каждой — практики и ягьи этой темы (счётчики считаются из данных)
export interface ThemeTile { key: ThemeKey, tn: string }
export const THEME_TILES: ThemeTile[] = [
  { key: 'money', tn: 'Достаток' },
  { key: 'health', tn: 'Здоровье' },
  { key: 'protect', tn: 'Защита' },
  { key: 'love', tn: 'Отношения' },
  { key: 'spirit', tn: 'Дух' },
  { key: 'work', tn: 'Дело' }
]

// ---------- Отзывы ----------
// Реальные отзывы клиентов. Позже источником станет Supabase (таблица reviews),
// одобренные модератором записи заменят/дополнят этот массив; форма данных та же.
export interface ReviewVideo {
  type: 'youtube' | 'file' // youtube — по id/ссылке; file — прямой mp4
  src: string // id ролика YouTube ИЛИ URL файла
  poster?: string // обложка (для file и как запасная для youtube)
  title?: string // подпись/заголовок ролика
}

export interface Review {
  stars: number // 1..5
  text?: string // текст отзыва (для текстовых карточек)
  tag?: string // о чём отзыв: практика / услуга / поездка
  name?: string // имя (если человек его оставил)
  video?: ReviewVideo // видеоотзыв — карточка с проигрывателем
}

export const REVIEWS: Review[] = [
  {
    stars: 5,
    tag: 'Смрити-медитация',
    text: 'Смрити-медитация Александры помогла мне отпустить прежнюю боль и избавиться от внутренних блоков. Результаты удивительные и стабильные.'
  },
  {
    stars: 5,
    tag: 'Амулет · практика',
    text: 'Прекрасный подход к практике осознанности. Амулет от Александры добавляет особую энергию и поддержку в повседневной жизни.'
  },
  {
    stars: 5,
    tag: 'Годовой гороскоп',
    text: 'Консультация по астрологии (годовой гороскоп) дала понимание своего года. Сначала я не поверила, но в течение года давала Александре обратную связь — и всё шаг за шагом происходило в точности. Очень благодарна за её советы и поддержку даже после гороскопа.'
  },
  {
    stars: 5,
    tag: 'Смрити-медитация',
    text: 'Практика Смрити-медитации дала мне ощутимый прогресс в саморазвитии и внутренней устойчивости. Рекомендую всем, кто ищет глубину.'
  },
  {
    stars: 5,
    tag: 'Поездка в Индию',
    text: 'Очень вдохновляющие туры! Они действительно помогают настроиться на нужный внутренний настрой и энергию. Поездка в Индию была как мираж — с последующими интересными событиями в жизни: рост у мужа на работе, беременность. Теперь бы со всем справиться :)'
  }
  // Видеоотзыв — карточка с проигрывателем. Раскомментируйте и подставьте свой ролик:
  // {
  //   stars: 5,
  //   tag: 'Видеоотзыв',
  //   video: { type: 'youtube', src: 'ВИДЕО_ID', title: 'Отзыв о поездке' }
  //   // либо: video: { type: 'file', src: '/videos/review.mp4', poster: '/images/tour.jpg' }
  // }
]

// ---------- Справочники для админки ----------
export const THEME_LABELS: Record<ThemeKey, string> = {
  money: 'Достаток',
  health: 'Здоровье',
  protect: 'Защита',
  love: 'Отношения',
  spirit: 'Дух',
  work: 'Дело'
}

export const TOUR_CAT_LABELS: Record<TourCat, string> = {
  temples: 'Храмы и традиции',
  practice: 'Йога и практика',
  journey: 'Впечатления',
  rest: 'Восстановление'
}

// ---------- Настройки сайта (yagya.settings) ----------
export interface SiteSettings {
  payLinks: { yagya: string, consult: string, tour: string }
  telegramContact: string
  instagramUrl: string
}

/** Ключи в yagya.settings ↔ поля SiteSettings */
export const SETTING_KEYS = {
  pay_link_yagya: 'Ссылка ЮKassa — ягьи',
  pay_link_consult: 'Ссылка ЮKassa — консультации и практики',
  pay_link_tour: 'Ссылка ЮKassa — сопровождение туров',
  telegram_contact: 'Telegram для связи',
  instagram_url: 'Instagram'
} as const
export type SettingKey = keyof typeof SETTING_KEYS

/** Всё, что сайт получает из /api/content */
export interface SiteContent {
  yagyi: Yagya[]
  praktiki: Practice[]
  tury: Tour[]
  reviews: Review[]
  settings: SiteSettings
}

// =====================================================================
// Строки БД ↔ форма данных сайта. Одни и те же функции использует сервер
// (чтение для витрины) и админка (заполнение пустой БД текущим контентом).
// =====================================================================
// Значения из БД могут прийти null; формы и функции ниже это переживают (|| '').
export interface YagyaRow {
  id?: string
  slug: string
  title: string
  deity: string
  theme: ThemeKey
  goal: string
  date_label: string
  price: string
  image?: string
  sort: number
  is_active: boolean
}

export interface ServiceRow {
  id?: string
  slug: string
  title: string
  theme: ThemeKey
  theme_label: string
  expert: string
  description: string
  format: string
  duration: string
  price: string
  sort: number
  is_active: boolean
  is_published: boolean
}

export interface TourRow {
  id?: string
  slug: string
  title: string
  tagline: string
  category: TourCat
  category_label: string
  status: TourStatus
  duration: string
  price: string
  price_note: string
  cities: string[]
  cover: string
  cover_pos: string
  gallery: string[]
  about: string[]
  focus: string
  program: TourProgram[]
  note: string
  sort: number
  is_active: boolean
}

export interface ReviewRow {
  id?: string
  name: string
  text: string
  rating: number
  tag: string
  source?: string
  contact?: string
  video_url: string
  video_poster: string
  status: string
  is_active: boolean
  sort: number
  created_at?: string
}

/** Простой slug из русского названия: «Лакшми-ягья» → «lakshmi-yagya» */
export function slugify(s: string): string {
  const map: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
    к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
    х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
  }
  return s.toLowerCase().split('').map(c => map[c] ?? c).join('')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || `item-${Date.now()}`
}

export function yagyaFromRow(r: YagyaRow): Yagya {
  return {
    n: r.title,
    god: r.deity,
    cat: r.theme,
    cl: THEME_LABELS[r.theme] || '',
    p: r.goal || '',
    d: r.date_label || '',
    pr: r.price || ''
  }
}

export function yagyaToRow(y: Yagya, sort = 0): YagyaRow {
  return {
    slug: slugify(y.n), title: y.n, deity: y.god, theme: y.cat, goal: y.p,
    date_label: y.d, price: y.pr, sort, is_active: true
  }
}

export function practiceFromRow(r: ServiceRow): Practice {
  return {
    n: r.title,
    cat: r.theme,
    cl: r.theme_label || THEME_LABELS[r.theme] || '',
    who: r.expert || '',
    p: r.description || '',
    fmt: r.format || '',
    dur: r.duration || '',
    pr: r.price || ''
  }
}

export function practiceToRow(p: Practice, sort = 0): ServiceRow {
  return {
    slug: slugify(p.n), title: p.n, theme: p.cat, theme_label: p.cl, expert: p.who,
    description: p.p, format: p.fmt, duration: p.dur, price: p.pr, sort,
    is_active: true, is_published: true
  }
}

export function tourFromRow(r: TourRow): Tour {
  const t: Tour = {
    id: r.slug,
    n: r.title,
    sub: r.tagline || '',
    cat: r.category,
    cl: r.category_label || TOUR_CAT_LABELS[r.category] || '',
    status: r.status in TOUR_STATUS ? r.status : 'dates',
    d: r.duration || '',
    pr: r.price || '',
    route: r.cities || [],
    img: r.cover || '/images/tour.jpg',
    pos: r.cover_pos || '50% 50%',
    about: r.about || [],
    focus: r.focus || '',
    program: Array.isArray(r.program) ? r.program : []
  }
  if (r.price_note) t.prNote = r.price_note
  if (r.gallery?.length) t.gallery = r.gallery
  if (r.note) t.note = r.note
  return t
}

export function tourToRow(t: Tour, sort = 0): TourRow {
  return {
    slug: t.id, title: t.n, tagline: t.sub, category: t.cat, category_label: t.cl,
    status: t.status, duration: t.d, price: t.pr, price_note: t.prNote || '',
    cities: t.route, cover: t.img, cover_pos: t.pos, gallery: t.gallery || [],
    about: t.about, focus: t.focus, program: t.program, note: t.note || '',
    sort, is_active: true
  }
}

export function reviewFromRow(r: ReviewRow): Review {
  const rev: Review = { stars: Math.min(5, Math.max(1, r.rating || 5)) }
  if (r.text) rev.text = r.text
  if (r.tag) rev.tag = r.tag
  if (r.name && r.name !== 'Аноним') rev.name = r.name
  if (r.video_url) {
    const isYt = /youtu\.?be/.test(r.video_url) || !/[/.]/.test(r.video_url)
    rev.video = { type: isYt ? 'youtube' : 'file', src: r.video_url }
    if (r.video_poster) rev.video.poster = r.video_poster
  }
  return rev
}

export function reviewToRow(r: Review, sort = 0): ReviewRow {
  return {
    name: r.name || 'Аноним', text: r.text || '', rating: r.stars, tag: r.tag || '',
    source: 'admin', video_url: r.video?.src || '', video_poster: r.video?.poster || '',
    status: 'approved', is_active: true, sort
  }
}
