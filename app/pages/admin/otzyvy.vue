<script setup lang="ts">
/**
 * Отзывы: модерация присланных с сайта (status='pending') и ручное добавление.
 * На сайт попадают только is_active=true и status='approved'.
 */
import type { ReviewRow } from '#shared/catalog'

const { rows, loading, load, save, patch, remove, move } = useAdminTable<ReviewRow>('reviews')
onMounted(load)

type Tab = 'pending' | 'approved' | 'rejected'
const tab = ref<Tab>('pending')
const TABS = computed(() => [
  { value: 'pending', label: `На модерации (${rows.value.filter(r => r.status === 'pending').length})` },
  { value: 'approved', label: 'Опубликованные' },
  { value: 'rejected', label: 'Отклонённые' }
])
const list = computed(() => rows.value.filter(r => (r.status || 'approved') === tab.value))

const open = ref(false)
const form = ref<ReviewRow>(blank())
const saving = ref(false)

function blank(): ReviewRow {
  return { name: '', text: '', rating: 5, tag: '', source: 'admin', video_url: '', video_poster: '', status: 'approved', is_active: true, sort: 0 }
}
function edit(r?: ReviewRow) {
  form.value = r ? { ...r } : blank()
  open.value = true
}
async function submit() {
  saving.value = true
  const f = form.value
  f.name = f.name.trim() || 'Аноним'
  f.is_active = f.status === 'approved'
  if (await save(f)) open.value = false
  saving.value = false
}

const approve = (r: ReviewRow) => patch(r.id!, { status: 'approved', is_active: true }, 'Опубликовано')
const reject = (r: ReviewRow) => patch(r.id!, { status: 'rejected', is_active: false }, 'Отклонено')
const date = (s?: string) => (s ? new Date(s).toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' }) : '')

/** Индекс в общем списке — для сдвига порядка среди опубликованных */
function moveIn(r: ReviewRow, dir: -1 | 1) {
  const i = list.value.indexOf(r)
  const other = list.value[i + dir]
  if (!other) return
  move(rows.value.indexOf(r), (rows.value.indexOf(other) - rows.value.indexOf(r)) > 0 ? 1 : -1)
}
</script>

<template>
  <div class="flex max-w-4xl flex-col gap-4">
    <AdminPageHead title="Отзывы" description="Отзывы с сайта не публикуются сами — одобрите их здесь.">
      <UButton icon="i-lucide-plus" @click="edit()">
        Добавить отзыв
      </UButton>
    </AdminPageHead>

    <UTabs v-model="tab" :items="TABS" :content="false" />

    <UCard v-if="loading && !rows.length">
      Загрузка…
    </UCard>
    <UCard v-else-if="!list.length">
      Здесь пусто.
    </UCard>

    <UCard v-for="(r, i) in list" :key="r.id" :ui="{ body: 'p-3 sm:p-4' }">
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap items-center gap-2 text-sm">
          <span class="text-primary">{{ '★'.repeat(r.rating || 5) }}</span>
          <b>{{ r.name }}</b>
          <UBadge v-if="r.tag" variant="soft" color="neutral">
            {{ r.tag }}
          </UBadge>
          <UBadge v-if="r.video_url" variant="soft" icon="i-lucide-video">
            видео
          </UBadge>
          <span class="text-muted">{{ date(r.created_at) }}</span>
          <span v-if="r.contact" class="text-muted">· {{ r.contact }}</span>
        </div>
        <p class="text-sm whitespace-pre-line">
          {{ r.text }}
        </p>
        <a v-if="r.video_url" :href="r.video_url" target="_blank" rel="noopener" class="text-sm break-all text-primary underline">{{ r.video_url }}</a>
        <div class="flex flex-wrap gap-2">
          <UButton v-if="r.status !== 'approved'" size="xs" color="success" icon="i-lucide-check" @click="approve(r)">
            Опубликовать
          </UButton>
          <UButton v-if="r.status !== 'rejected'" size="xs" color="neutral" variant="outline" icon="i-lucide-ban" @click="reject(r)">
            {{ r.status === 'approved' ? 'Снять с сайта' : 'Отклонить' }}
          </UButton>
          <template v-if="tab === 'approved'">
            <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-up" :disabled="i === 0" @click="moveIn(r, -1)" />
            <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-down" :disabled="i === list.length - 1" @click="moveIn(r, 1)" />
          </template>
          <UButton size="xs" variant="soft" icon="i-lucide-pencil" @click="edit(r)">
            Изменить
          </UButton>
          <UButton v-if="r.status === 'rejected'" size="xs" color="error" variant="ghost" icon="i-lucide-trash-2" @click="remove(r.id!)">
            Удалить
          </UButton>
        </div>
      </div>
    </UCard>

    <USlideover v-model:open="open" :title="form.id ? 'Отзыв' : 'Новый отзыв'">
      <template #body>
        <form id="review-form" class="flex flex-col gap-4" @submit.prevent="submit">
          <UFormField label="Оценка">
            <USelect v-model="form.rating" :items="[5, 4, 3, 2, 1].map(n => ({ value: n, label: '★'.repeat(n) }))" class="w-full" />
          </UFormField>
          <UFormField label="Текст">
            <UTextarea v-model="form.text" :rows="5" autoresize class="w-full" />
          </UFormField>
          <UFormField label="Подпись" help="Пусто — без имени">
            <UInput v-model="form.name" class="w-full" />
          </UFormField>
          <UFormField label="О чём отзыв" help="«Смрити-медитация», «Поездка в Индию»">
            <UInput v-model="form.tag" class="w-full" />
          </UFormField>
          <UFormField label="Видео" help="Ссылка на YouTube или загрузите mp4">
            <AdminImageField v-model="form.video_url" folder="reviews" accept="video/mp4" />
          </UFormField>
          <UFormField v-if="form.video_url" label="Обложка видео">
            <AdminImageField v-model="form.video_poster" folder="reviews" />
          </UFormField>
          <UFormField label="Статус">
            <USelect
              v-model="form.status"
              :items="[{ value: 'approved', label: 'Опубликован' }, { value: 'pending', label: 'На модерации' }, { value: 'rejected', label: 'Отклонён' }]"
              class="w-full"
            />
          </UFormField>
        </form>
      </template>
      <template #footer>
        <UButton type="submit" form="review-form" :loading="saving">
          Сохранить
        </UButton>
        <UButton color="neutral" variant="ghost" @click="open = false">
          Отмена
        </UButton>
      </template>
    </USlideover>
  </div>
</template>
