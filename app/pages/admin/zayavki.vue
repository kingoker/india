<script setup lang="ts">
/** Заявки с сайта (квиз, запись, лист ожидания). Только просмотр и статус «обработана». */
interface Lead {
  id: string
  type: string
  subject: string | null
  service: string | null
  name: string
  contact: string
  birth_date: string | null
  birth_time: string | null
  birth_place: string | null
  for_whom: string | null
  intention: string | null
  message: string | null
  status: string | null
  created_at: string
}

const { rows, loading, load, patch } = useAdminTable<Lead & { sort?: number }>('leads', { order: 'created_at', ascending: false })
onMounted(load)

const filter = ref<'new' | 'processed' | 'all'>('new')
const TABS = computed(() => [
  { value: 'new', label: `Новые (${rows.value.filter(r => (r.status || 'new') === 'new').length})` },
  { value: 'processed', label: 'Обработанные' },
  { value: 'all', label: 'Все' }
])
const list = computed(() => filter.value === 'all' ? rows.value : rows.value.filter(r => (r.status || 'new') === filter.value))

const TYPE: Record<string, string> = {
  consultation: 'Консультация', practice: 'Практика', yagya: 'Ягья', tour: 'Тур',
  waitlist: 'Лист ожидания', course: 'Курс', general: 'Вопрос', payment: 'Оплата'
}
const date = (s: string) => new Date(s).toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })
const contactHref = (c: string) => c.startsWith('@')
  ? `https://t.me/${c.slice(1)}`
  : /^\+?[\d\s()-]{7,}$/.test(c) ? `tel:${c.replace(/[^\d+]/g, '')}` : c.includes('@') ? `mailto:${c}` : undefined

function details(r: Lead) {
  return [
    ['Тема', r.subject], ['Услуга', r.service], ['Для кого', r.for_whom], ['Намерение', r.intention],
    ['Дата рождения', [r.birth_date, r.birth_time].filter(Boolean).join(', ')], ['Место рождения', r.birth_place],
    ['Сообщение', r.message]
  ].filter(([, v]) => v) as [string, string][]
}
</script>

<template>
  <div class="flex max-w-4xl flex-col gap-4">
    <AdminPageHead title="Заявки" description="Всё, что приходит в Telegram, сохраняется и здесь.">
      <UButton color="neutral" variant="outline" icon="i-lucide-refresh-cw" :loading="loading" @click="load">
        Обновить
      </UButton>
    </AdminPageHead>

    <UTabs v-model="filter" :items="TABS" :content="false" />

    <UCard v-if="loading && !rows.length">
      Загрузка…
    </UCard>
    <UCard v-else-if="!list.length">
      Здесь пусто.
    </UCard>

    <UCard v-for="r in list" :key="r.id" :ui="{ body: 'p-3 sm:p-4' }" :class="r.status === 'processed' ? 'opacity-70' : ''">
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap items-center gap-2 text-sm">
          <UBadge :color="r.status === 'processed' ? 'neutral' : 'primary'" variant="soft">
            {{ TYPE[r.type] || r.type }}
          </UBadge>
          <b>{{ r.name }}</b>
          <a v-if="contactHref(r.contact)" :href="contactHref(r.contact)" target="_blank" rel="noopener" class="text-primary underline">{{ r.contact }}</a>
          <span v-else>{{ r.contact }}</span>
          <span class="ml-auto text-muted">{{ date(r.created_at) }}</span>
        </div>
        <dl v-if="details(r).length" class="grid gap-x-3 gap-y-1 text-sm" style="grid-template-columns: max-content 1fr">
          <template v-for="[k, v] in details(r)" :key="k">
            <dt class="text-muted">
              {{ k }}
            </dt>
            <dd class="whitespace-pre-line">
              {{ v }}
            </dd>
          </template>
        </dl>
        <div>
          <UButton
            v-if="r.status !== 'processed'"
            size="xs"
            color="success"
            variant="soft"
            icon="i-lucide-check"
            @click="patch(r.id, { status: 'processed' }, 'Отмечено как обработанная')"
          >
            Обработана
          </UButton>
          <UButton v-else size="xs" color="neutral" variant="ghost" icon="i-lucide-undo-2" @click="patch(r.id, { status: 'new' }, 'Возвращено в новые')">
            Вернуть в новые
          </UButton>
        </div>
      </div>
    </UCard>
  </div>
</template>
