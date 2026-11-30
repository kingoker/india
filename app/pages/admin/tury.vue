<script setup lang="ts">
import { TOUR_CAT_LABELS, TOUR_STATUS, slugify } from '#shared/catalog'
import type { TourCat, TourRow, TourStatus } from '#shared/catalog'

const { rows, loading, load, save, patch, remove, move } = useAdminTable<TourRow>('tours')
onMounted(load)

const CATS = Object.entries(TOUR_CAT_LABELS).map(([value, label]) => ({ value: value as TourCat, label }))
const STATUSES = Object.entries(TOUR_STATUS).map(([value, s]) => ({ value: value as TourStatus, label: `${s.label} — кнопка «${s.cta}»` }))

const open = ref(false)
const form = ref<TourRow>(blank())
const saving = ref(false)

function blank(): TourRow {
  return {
    slug: '', title: '', tagline: '', category: 'temples', category_label: '', status: 'dates',
    duration: '', price: '', price_note: '', cities: [], cover: '', cover_pos: '50% 50%',
    gallery: [], about: [''], focus: '', program: [{ items: [''] }], note: '',
    sort: rows.value.length, is_active: true
  }
}
function edit(r?: TourRow) {
  form.value = r ? JSON.parse(JSON.stringify(r)) : blank()
  if (!form.value.program?.length) form.value.program = [{ items: [''] }]
  open.value = true
}
async function submit() {
  if (!form.value.title.trim()) return
  saving.value = true
  const f = form.value
  if (!f.slug) f.slug = slugify(f.title)
  // Пустые строки из редактора списков не сохраняем
  f.about = f.about.map(s => s.trim()).filter(Boolean)
  f.program = f.program
    .map(p => ({ ...(p.t?.trim() ? { t: p.t.trim() } : {}), items: p.items.map(s => s.trim()).filter(Boolean) }))
    .filter(p => p.items.length)
  if (await save(f)) open.value = false
  saving.value = false
}

// Фокус кадра обложки: два ползунка вместо «62% 30%»
const posX = computed({
  get: () => Number.parseInt(form.value.cover_pos?.split(' ')[0] || '50') || 50,
  set: v => (form.value.cover_pos = `${v}% ${posY.value}%`)
})
const posY = computed({
  get: () => Number.parseInt(form.value.cover_pos?.split(' ')[1] || '50') || 50,
  set: v => (form.value.cover_pos = `${posX.value}% ${v}%`)
})
</script>

<template>
  <div class="flex max-w-4xl flex-col gap-4">
    <AdminPageHead title="Туры" description="Карточки и окно «Подробнее» на странице «Туры», подборка на главной.">
      <UButton icon="i-lucide-plus" @click="edit()">
        Добавить тур
      </UButton>
    </AdminPageHead>

    <UCard v-if="loading && !rows.length">
      Загрузка…
    </UCard>
    <UCard v-else-if="!rows.length">
      Пока пусто. Перенесите текущий контент на странице «Обзор» или добавьте тур.
    </UCard>

    <UCard v-for="(r, i) in rows" :key="r.id" :ui="{ body: 'p-3 sm:p-4' }" :class="r.is_active ? '' : 'opacity-60'">
      <div class="flex flex-wrap items-center gap-3">
        <img v-if="r.cover" :src="r.cover" alt="" class="size-14 rounded-md object-cover" :style="{ objectPosition: r.cover_pos || undefined }">
        <div class="min-w-0 flex-1">
          <div class="font-medium">
            {{ r.title }}
          </div>
          <div class="text-sm text-muted">
            {{ TOUR_STATUS[r.status]?.label }} · {{ r.duration || 'длительность не указана' }} · <b class="text-default">{{ r.price || 'без цены' }}</b>
          </div>
        </div>
        <AdminRowActions
          :active="r.is_active"
          :first="i === 0"
          :last="i === rows.length - 1"
          @up="move(i, -1)"
          @down="move(i, 1)"
          @toggle="patch(r.id!, { is_active: !r.is_active }, r.is_active ? 'Скрыто с сайта' : 'Показано на сайте')"
          @edit="edit(r)"
          @remove="remove(r.id!)"
        />
      </div>
    </UCard>

    <USlideover v-model:open="open" :title="form.id ? 'Тур' : 'Новый тур'" :ui="{ content: 'sm:max-w-2xl' }">
      <template #body>
        <form id="tour-form" class="flex flex-col gap-5" @submit.prevent="submit">
          <UFormField label="Название" required>
            <UInput v-model="form.title" class="w-full" />
          </UFormField>
          <UFormField label="Подзаголовок">
            <UInput v-model="form.tagline" class="w-full" />
          </UFormField>
          <UFormField label="Адрес в ссылке" help="/tury?tour=… — латиницей; пусто — из названия. Меняйте осторожно: старые ссылки перестанут открывать тур.">
            <UInput v-model="form.slug" class="w-full" />
          </UFormField>
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Направление" help="Фильтр на странице">
              <USelect v-model="form.category" :items="CATS" class="w-full" />
            </UFormField>
            <UFormField label="Подпись направления" help="Пусто — как у направления">
              <UInput v-model="form.category_label" class="w-full" />
            </UFormField>
          </div>
          <UFormField label="Статус" help="Прошедшие и новые программы ведут в лист ожидания">
            <USelect v-model="form.status" :items="STATUSES" class="w-full" />
          </UFormField>
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Цена" help="«от 150 000 ₽»">
              <UInput v-model="form.price" class="w-full" />
            </UFormField>
            <UFormField label="Длительность" help="«11 дней»; пусто — не утверждена">
              <UInput v-model="form.duration" class="w-full" />
            </UFormField>
          </div>
          <UFormField label="От чего зависит цена">
            <UTextarea v-model="form.price_note" autoresize class="w-full" />
          </UFormField>
          <UFormField label="Маршрут" help="Остановки по порядку, Enter после каждой">
            <UInputTags v-model="form.cities" class="w-full" />
          </UFormField>

          <USeparator label="Фото" />
          <UFormField label="Обложка">
            <AdminImageField v-model="form.cover" folder="tours" />
          </UFormField>
          <div v-if="form.cover" class="grid grid-cols-[1fr_auto] items-center gap-4">
            <div class="flex flex-col gap-3">
              <UFormField :label="`Фокус по горизонтали: ${posX}%`">
                <USlider v-model="posX" :min="0" :max="100" />
              </UFormField>
              <UFormField :label="`Фокус по вертикали: ${posY}%`">
                <USlider v-model="posY" :min="0" :max="100" />
              </UFormField>
            </div>
            <img :src="form.cover" alt="" class="h-28 w-20 rounded-md object-cover" :style="{ objectPosition: form.cover_pos || undefined }">
          </div>
          <UFormField label="Галерея для окна «Подробнее»">
            <AdminGalleryField v-model="form.gallery" folder="tours" />
          </UFormField>

          <USeparator label="Описание" />
          <UFormField label="Абзацы описания">
            <AdminTextList v-model="form.about" :rows="3" add-label="Добавить абзац" />
          </UFormField>
          <UFormField label="Главный акцент">
            <UTextarea v-model="form.focus" autoresize class="w-full" />
          </UFormField>

          <USeparator label="Программа" />
          <div v-for="(part, pi) in form.program" :key="pi" class="flex flex-col gap-2 rounded-md border border-default p-3">
            <div class="flex items-center gap-2">
              <UInput v-model="part.t" placeholder="Заголовок части (необязательно)" class="flex-1" />
              <UButton
                v-if="form.program.length > 1"
                icon="i-lucide-trash-2"
                color="error"
                variant="ghost"
                aria-label="Удалить часть"
                @click="form.program.splice(pi, 1)"
              />
            </div>
            <AdminTextList v-model="part.items" add-label="Добавить пункт" />
          </div>
          <div>
            <UButton size="sm" variant="outline" icon="i-lucide-plus" @click="form.program.push({ items: [''] })">
              Добавить часть маршрута
            </UButton>
          </div>
          <UFormField label="Нагрузка и важные условия">
            <UTextarea v-model="form.note" autoresize class="w-full" />
          </UFormField>
          <USwitch v-model="form.is_active" label="Показывать на сайте" />
        </form>
      </template>
      <template #footer>
        <UButton type="submit" form="tour-form" :loading="saving">
          Сохранить
        </UButton>
        <UButton color="neutral" variant="ghost" @click="open = false">
          Отмена
        </UButton>
      </template>
    </USlideover>
  </div>
</template>
