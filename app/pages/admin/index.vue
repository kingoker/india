<script setup lang="ts">
/**
 * Обзор: что ждёт внимания (новые заявки, отзывы на модерации) и
 * первичное заполнение пустых таблиц текущим контентом сайта.
 */
import {
  PRAKTIKI, REVIEWS, TURY, YAGYI, practiceToRow, reviewToRow, tourToRow, yagyaToRow
} from '#shared/catalog'

const db = useAdminDb()
const notify = useAdminNotify()

const counts = ref({ yagyas: 0, services: 0, tours: 0, reviews: 0, pendingReviews: 0, newLeads: 0 })
const seeding = ref(false)

async function count(table: string, filter?: [string, string]) {
  let q = db.from(table).select('id', { count: 'exact', head: true })
  if (filter) q = q.eq(filter[0], filter[1])
  const { count: n, error } = await q
  if (error) throw error
  return n || 0
}

async function load() {
  try {
    const [yagyas, services, tours, reviews, pendingReviews, newLeads] = await Promise.all([
      count('yagyas'), count('services'), count('tours'), count('reviews', ['status', 'approved']),
      count('reviews', ['status', 'pending']), count('leads', ['status', 'new'])
    ])
    counts.value = { yagyas, services, tours, reviews, pendingReviews, newLeads }
  } catch (e) {
    notify.fail(e)
  }
}
onMounted(load)

const empty = computed(() => !counts.value.yagyas || !counts.value.services || !counts.value.tours)

/** Переносит захардкоженный контент в пустые таблицы (непустые не трогает) */
async function seed() {
  seeding.value = true
  try {
    const jobs: PromiseLike<{ error: unknown }>[] = []
    if (!counts.value.yagyas) jobs.push(db.from('yagyas').insert(YAGYI.map((y, i) => yagyaToRow(y, i))))
    if (!counts.value.services) jobs.push(db.from('services').insert(PRAKTIKI.map((p, i) => practiceToRow(p, i))))
    if (!counts.value.tours) jobs.push(db.from('tours').insert(TURY.map((t, i) => tourToRow(t, i))))
    if (!counts.value.reviews) jobs.push(db.from('reviews').insert(REVIEWS.map((r, i) => reviewToRow(r, i))))
    const res = await Promise.all(jobs)
    const err = res.find(r => r.error)?.error
    if (err) throw err
    notify.ok('Контент перенесён в базу')
    await load()
  } catch (e) {
    notify.fail(e)
  } finally {
    seeding.value = false
  }
}

const CARDS = computed(() => [
  { label: 'Новые заявки', value: counts.value.newLeads, to: '/admin/zayavki', icon: 'i-lucide-inbox', accent: counts.value.newLeads > 0 },
  { label: 'Отзывы на модерации', value: counts.value.pendingReviews, to: '/admin/otzyvy', icon: 'i-lucide-message-square-quote', accent: counts.value.pendingReviews > 0 },
  { label: 'Ягьи', value: counts.value.yagyas, to: '/admin/yagyi', icon: 'i-lucide-flame' },
  { label: 'Практики', value: counts.value.services, to: '/admin/praktiki', icon: 'i-lucide-sparkles' },
  { label: 'Туры', value: counts.value.tours, to: '/admin/tury', icon: 'i-lucide-map' }
])
</script>

<template>
  <div class="flex max-w-4xl flex-col gap-6">
    <AdminPageHead title="Обзор" description="Изменения появляются на сайте сразу после сохранения (обновите страницу сайта)." />

    <UAlert
      v-if="empty"
      color="warning"
      variant="soft"
      icon="i-lucide-database"
      title="В базе пока нет части контента"
      description="Сейчас сайт показывает встроенные данные. Перенесите их в базу одной кнопкой, чтобы редактировать здесь. Заполненные разделы не изменятся (отзывы переносятся, если опубликованных ещё нет)."
      :actions="[{ label: 'Перенести контент сайта в базу', loading: seeding, onClick: seed }]"
    />

    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <NuxtLink v-for="c in CARDS" :key="c.label" :to="c.to">
        <UCard :class="c.accent ? 'ring-2 ring-primary' : ''">
          <div class="flex items-center gap-3">
            <UIcon :name="c.icon" class="size-6 text-primary" />
            <div>
              <div class="text-2xl font-semibold">
                {{ c.value }}
              </div>
              <div class="text-sm text-muted">
                {{ c.label }}
              </div>
            </div>
          </div>
        </UCard>
      </NuxtLink>
    </div>
  </div>
</template>
