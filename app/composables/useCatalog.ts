/**
 * Контент витрины «Взгляд сверху».
 * Данные приходят из Supabase через /api/content (загружает плагин content.ts один раз
 * при SSR); если БД недоступна — запасные массивы из shared/catalog.ts.
 * Форма данных та же, поэтому потребители не знают, откуда пришёл контент.
 */
import {
  PRAKTIKI, REVIEWS, THEME_TILES, TOUR_FILTERS, TOUR_SELF_BOOKED, TOUR_STATUS, TURY,
  YAGYA_FILTERS, YAGYI
} from '#shared/catalog'
import type { SiteContent, SiteSettings } from '#shared/catalog'

export type {
  Filter, Practice, Review, ReviewVideo, ThemeKey, Tour, TourCat, TourProgram, TourStatus, Yagya
} from '#shared/catalog'

// Русская плюрализация: (n, форма-1, форма-2..4, форма-many)
function plural(n: number, one: string, few: string, many: string): string {
  const m = n % 100
  const d = n % 10
  if (m > 10 && m < 20) return many
  if (d > 1 && d < 5) return few
  if (d === 1) return one
  return many
}

/** Глобальный стейт контента (заполняется плагином content.ts) */
export function useSiteContent() {
  return useState<SiteContent | null>('site-content', () => null)
}

export function useCatalog() {
  const c = useSiteContent().value
  return {
    YAGYI: c?.yagyi.length ? c.yagyi : YAGYI,
    PRAKTIKI: c?.praktiki.length ? c.praktiki : PRAKTIKI,
    TURY: c?.tury.length ? c.tury : TURY,
    REVIEWS: c?.reviews.length ? c.reviews : REVIEWS,
    TOUR_STATUS,
    TOUR_SELF_BOOKED,
    YAGYA_FILTERS,
    TOUR_FILTERS,
    THEME_TILES,
    plural
  }
}

/** Ссылки на оплату и контакты: из админки (yagya.settings), иначе из .env */
export function useSiteSettings(): SiteSettings {
  const pub = useRuntimeConfig().public
  const s = useSiteContent().value?.settings
  const env = pub.payLinks as SiteSettings['payLinks']
  return {
    payLinks: {
      yagya: s?.payLinks.yagya || env.yagya,
      consult: s?.payLinks.consult || env.consult,
      tour: s?.payLinks.tour || env.tour
    },
    telegramContact: s?.telegramContact || (pub.telegramContact as string),
    instagramUrl: s?.instagramUrl || (pub.instagramUrl as string)
  }
}
