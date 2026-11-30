// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui'
  ],

  devtools: {
    enabled: true
  },

  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,400;0,500;0,600;0,700;1,500;1,600&family=Golos+Text:wght@400;500;600&display=swap'
        }
      ]
    }
  },

  css: ['~/assets/css/main.css'],

  // Дизайн «Взгляд сверху» — тёплая «ночная» витрина, светлая тема без переключателя.
  colorMode: {
    preference: 'light',
    fallback: 'light'
  },

  runtimeConfig: {
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    // Серверный (service_role) ключ — только на сервере, для записи заявок в обход RLS.
    supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY,
    public: {
      // Публичный адрес сайта (https://домен, без слэша в конце) — canonical, og:url, sitemap, robots
      siteUrl: (process.env.SITE_URL || '').replace(/\/$/, ''),
      // Supabase (self-hosted VPS). anon key безопасно держать на клиенте.
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_KEY,
      // Схема проекта в общем self-hosted Supabase (один инстанс = один «проект»)
      supabaseSchema: process.env.SUPABASE_SCHEMA || 'yagya',
      telegramChatIds: process.env.TELEGRAM_CHAT_IDS?.split(',') || [],
      telegramContact: process.env.TELEGRAM_CONTACT || 'https://t.me/ll_tuo_sole',
      instagramUrl: process.env.INSTAGRAM_URL || 'https://www.instagram.com/ll_tuo_sole/',
      metrikaId: process.env.YANDEX_METRIKA_ID || '',
      // Реквизиты оператора персональных данных (подвал и юридические страницы)
      // Данные ИП публичные (ЕГРИП), поэтому заданы значениями по умолчанию; .env их переопределяет.
      // Адрес — только регион: улицу, дом и квартиру ИП на сайте не публикуем.
      operator: {
        name: process.env.OPERATOR_NAME || 'ИП Карпенкова Татьяна Сергеевна',
        inn: process.env.OPERATOR_INN || '246313222187',
        ogrnLabel: process.env.OPERATOR_OGRN_LABEL || 'ОГРНИП',
        ogrn: process.env.OPERATOR_OGRN || '326246800009943',
        address: process.env.OPERATOR_ADDRESS || 'Красноярский край',
        email: process.env.OPERATOR_EMAIL || '',
        // true — только если базы данных реально стоят на территории РФ
        dbInRu: process.env.OPERATOR_DB_IN_RU === 'true'
      },
      // Платёжные ссылки ЮKassa без фиксированной суммы: клиент вводит сумму, согласованную
      // с экспертом. Своя ссылка на каждый тип услуги; пустая → кнопка «Оплатить» не показывается.
      // Основное место — админка (Настройки, yagya.settings); .env — запасной вариант.
      payLinks: {
        yagya: process.env.PAY_LINK_YAGYA || '',
        consult: process.env.PAY_LINK_CONSULT || '',
        tour: process.env.PAY_LINK_TOUR || ''
      }
    }
  },

  // Админка рендерится только в браузере (сессия Supabase в localStorage) и закрыта от поисковиков
  routeRules: {
    '/admin/**': { ssr: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
