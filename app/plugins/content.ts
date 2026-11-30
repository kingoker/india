/**
 * Загружает контент витрины (каталог, отзывы, настройки) один раз — при SSR,
 * клиент получает его через payload. Ошибка загрузки не ломает сайт:
 * useCatalog() отдаст запасные данные из shared/catalog.ts.
 */
import type { SiteContent } from '#shared/catalog'

export default defineNuxtPlugin(async () => {
  // Админка рендерится только на клиенте и читает БД сама
  if (useRoute().path.startsWith('/admin')) return
  const state = useSiteContent()
  await callOnce('site-content', async () => {
    try {
      state.value = await $fetch<SiteContent>('/api/content')
    } catch (e) {
      console.error('[content] не удалось загрузить контент, показываю запасной:', e)
    }
  })
})
