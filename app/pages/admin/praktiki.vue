<script setup lang="ts">
import { THEME_LABELS, slugify } from '#shared/catalog'
import type { ServiceRow, ThemeKey } from '#shared/catalog'

const { rows, loading, load, save, patch, remove, move } = useAdminTable<ServiceRow>('services')
onMounted(load)

const THEMES = Object.entries(THEME_LABELS).map(([value, label]) => ({ value: value as ThemeKey, label }))

const open = ref(false)
const form = ref<ServiceRow>(blank())
const saving = ref(false)

function blank(): ServiceRow {
  return {
    slug: '', title: '', theme: 'spirit', theme_label: '', expert: '', description: '',
    format: '', duration: '', price: '', sort: rows.value.length, is_active: true, is_published: true
  }
}
function edit(r?: ServiceRow) {
  form.value = r ? { ...r } : blank()
  open.value = true
}
async function submit() {
  if (!form.value.title.trim()) return
  saving.value = true
  if (!form.value.slug) form.value.slug = slugify(form.value.title)
  form.value.is_published = form.value.is_active
  if (await save(form.value)) open.value = false
  saving.value = false
}
</script>

<template>
  <div class="flex max-w-4xl flex-col gap-4">
    <AdminPageHead title="Практики и консультации" description="Список практик на странице «Ягьи и практики» и подборка по темам на главной.">
      <UButton icon="i-lucide-plus" @click="edit()">
        Добавить практику
      </UButton>
    </AdminPageHead>

    <UCard v-if="loading && !rows.length">
      Загрузка…
    </UCard>
    <UCard v-else-if="!rows.length">
      Пока пусто. Перенесите текущий контент на странице «Обзор» или добавьте практику.
    </UCard>

    <UCard v-for="(r, i) in rows" :key="r.id" :ui="{ body: 'p-3 sm:p-4' }" :class="r.is_active ? '' : 'opacity-60'">
      <div class="flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1">
          <div class="font-medium">
            {{ r.title }} <span class="text-muted">· {{ r.expert }}</span>
          </div>
          <div class="text-sm text-muted">
            {{ r.theme_label || THEME_LABELS[r.theme] }} · {{ r.format }} · {{ r.duration }} · <b class="text-default">{{ r.price || 'без цены' }}</b>
          </div>
        </div>
        <AdminRowActions
          :active="r.is_active"
          :first="i === 0"
          :last="i === rows.length - 1"
          @up="move(i, -1)"
          @down="move(i, 1)"
          @toggle="patch(r.id!, { is_active: !r.is_active, is_published: !r.is_active }, r.is_active ? 'Скрыто с сайта' : 'Показано на сайте')"
          @edit="edit(r)"
          @remove="remove(r.id!)"
        />
      </div>
    </UCard>

    <USlideover v-model:open="open" :title="form.id ? 'Практика' : 'Новая практика'">
      <template #body>
        <form id="practice-form" class="flex flex-col gap-4" @submit.prevent="submit">
          <UFormField label="Название" required>
            <UInput v-model="form.title" class="w-full" />
          </UFormField>
          <UFormField label="Кто ведёт">
            <UInput v-model="form.expert" class="w-full" placeholder="Александра" />
          </UFormField>
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Тема" help="Цвет и подборка на главной">
              <USelect v-model="form.theme" :items="THEMES" class="w-full" />
            </UFormField>
            <UFormField label="Подпись темы" help="Пусто — как у темы">
              <UInput v-model="form.theme_label" class="w-full" placeholder="Подсознание" />
            </UFormField>
          </div>
          <UFormField label="Описание">
            <UTextarea v-model="form.description" autoresize class="w-full" />
          </UFormField>
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Формат">
              <UInput v-model="form.format" class="w-full" placeholder="Онлайн, 1:1" />
            </UFormField>
            <UFormField label="Длительность">
              <UInput v-model="form.duration" class="w-full" placeholder="4–6 встреч" />
            </UFormField>
          </div>
          <UFormField label="Цена" help="«от 5 000 ₽» или «по запросу»">
            <UInput v-model="form.price" class="w-full" />
          </UFormField>
          <USwitch v-model="form.is_active" label="Показывать на сайте" />
        </form>
      </template>
      <template #footer>
        <UButton type="submit" form="practice-form" :loading="saving">
          Сохранить
        </UButton>
        <UButton color="neutral" variant="ghost" @click="open = false">
          Отмена
        </UButton>
      </template>
    </USlideover>
  </div>
</template>
