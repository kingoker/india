import {
  practiceFromRow, reviewFromRow, tourFromRow, yagyaFromRow
} from '#shared/catalog'
import type {
  ReviewRow, ServiceRow, SiteContent, TourRow, YagyaRow
} from '#shared/catalog'

/**
 * Контент витрины из Supabase: ягьи, практики, туры, одобренные отзывы, настройки.
 * Пустой массив = «бери запасные данные» (решает useCatalog на клиенте).
 * Читает под service_role, поэтому фильтры публикации задаём явно, а не полагаемся на RLS.
 */
export default defineEventHandler(async (): Promise<SiteContent> => {
  const empty: SiteContent = {
    yagyi: [], praktiki: [], tury: [], reviews: [],
    settings: { payLinks: { yagya: '', consult: '', tour: '' }, telegramContact: '', instagramUrl: '' }
  }
  const db = serverSupabase()
  if (!db) return empty

  const [y, s, t, r, st] = await Promise.all([
    db.from('yagyas').select('*').eq('is_active', true).order('sort').order('created_at'),
    db.from('services').select('*').eq('is_active', true).eq('is_published', true).order('sort').order('created_at'),
    db.from('tours').select('*').eq('is_active', true).order('sort').order('created_at'),
    db.from('reviews').select('*').eq('is_active', true).eq('status', 'approved')
      .order('sort').order('created_at', { ascending: false }),
    db.from('settings').select('key, value')
  ])
  for (const res of [y, s, t, r, st]) {
    if (res.error) console.error('[content] supabase:', res.error.message)
  }

  const kv = Object.fromEntries((st.data || []).map(row => [row.key, (row.value || '').trim()]))
  return {
    yagyi: ((y.data || []) as YagyaRow[]).map(yagyaFromRow),
    praktiki: ((s.data || []) as ServiceRow[]).map(practiceFromRow),
    tury: ((t.data || []) as TourRow[]).map(tourFromRow),
    reviews: ((r.data || []) as ReviewRow[]).map(reviewFromRow),
    settings: {
      payLinks: {
        yagya: kv.pay_link_yagya || '',
        consult: kv.pay_link_consult || '',
        tour: kv.pay_link_tour || ''
      },
      telegramContact: kv.telegram_contact || '',
      instagramUrl: kv.instagram_url || ''
    }
  }
})
