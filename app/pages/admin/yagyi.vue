<script setup lang="ts">
import { THEME_LABELS, slugify } from '#shared/catalog'
import type { ThemeKey, YagyaRow } from '#shared/catalog'

const { rows, loading, load, save, patch, remove, move } = useAdminTable<YagyaRow>('yagyas')
onMounted(load)

const THEMES = Object.entries(THEME_LABELS).map(([value, label]) => ({ value: value as ThemeKey, label }))

const open = ref(false)
const form = ref<YagyaRow>(blank())
const saving = ref(false)

function blank(): YagyaRow {
  return { slug: '', title: '', deity: '', theme: 'money', goal: '', date_label: '', price: '', sort: rows.value.length, is_active: true }
}
function edit(r?: YagyaRow) {
  form.value = r ? { ...r } : blank()
  open.value = true
}
async function submit() {
  if (!form.value.title.trim()) return
  saving.value = true
  if (!form.value.slug) form.value.slug = slugify(form.value.title)
  if (await save(form.value)) open.value = false
  saving.value = false
}
</script>

<template>
  <div class="flex max-w-4xl flex-col gap-4">
    <AdminPageHead title="Ягьи" description="Карточки на странице «Ягьи и практики» и в подборке по темам на главной.">
      <UButton icon="i-lucide-plus" @click="edit()">
        Добавить ягью
      </UButton>
    </AdminPageHead>

    <UCard v-if="loading && !rows.length">
      Загрузка…
    </UCard>
    <UCard v-else-if="!rows.length">
      Пока пусто. Перенесите текущий контент на странице «Обзор» или добавьте ягью.
    </UCard>

    <UCard v-for="(r, i) in rows" :key="r.id" :ui="{ body: 'p-3 sm:p-4' }" :class="r.is_active ? '' : 'opacity-60'">
      <div class="flex flex-wrap items-center gap-3">
        <div class="min-w-0 flex-1">
          <div class="font-medium">
            {{ r.title }} <span class="text-muted">· {{ r.deity }}</span>
          </div>
          <div class="text-sm text-muted">
            {{ THEME_LABELS[r.theme] }} · {{ r.date_label || 'дата не указана' }} · <b class="text-default">{{ r.price || 'без цены' }}</b>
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

    <USlideover v-model:open="open" :title="form.id ? 'Ягья' : 'Новая ягья'">
      <template #body>
        <form id="yagya-form" class="flex flex-col gap-4" @submit.prevent="submit">
          <UFormField label="Название" required>
            <UInput v-model="form.title" class="w-full" placeholder="Лакшми-ягья" />
          </UFormField>
          <UFormField label="Божество" required>
            <UInput v-model="form.deity" class="w-full" placeholder="Лакшми" />
          </UFormField>
          <UFormField label="Тема" help="Определяет цвет карточки, фильтр и подборку на главной">
            <USelect v-model="form.theme" :items="THEMES" class="w-full" />
          </UFormField>
          <UFormField label="Назначение">
            <UTextarea v-model="form.goal" autoresize class="w-full" />
          </UFormField>
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Ближайшая дата" help="Как показать: «5 окт»">
              <UInput v-model="form.date_label" class="w-full" />
            </UFormField>
            <UFormField label="Цена" help="«от 4 500 ₽»">
              <UInput v-model="form.price" class="w-full" />
            </UFormField>
          </div>
          <USwitch v-model="form.is_active" label="Показывать на сайте" />
        </form>
      </template>
      <template #footer>
        <UButton type="submit" form="yagya-form" :loading="saving">
          Сохранить
        </UButton>
        <UButton color="neutral" variant="ghost" @click="open = false">
          Отмена
        </UButton>
      </template>
    </USlideover>
  </div>
</template>
