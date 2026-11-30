<script setup lang="ts">
/** Настройки сайта (yagya.settings): ссылки ЮKassa и контакты. Пустое поле — берётся значение из .env. */
import { SETTING_KEYS } from '#shared/catalog'
import type { SettingKey } from '#shared/catalog'

const db = useAdminDb()
const notify = useAdminNotify()
const pub = useRuntimeConfig().public

const values = ref<Record<SettingKey, string>>(
  Object.fromEntries(Object.keys(SETTING_KEYS).map(k => [k, ''])) as Record<SettingKey, string>
)
const saving = ref(false)

// Что сейчас используется, если поле пустое
const ENV: Record<SettingKey, string> = {
  pay_link_yagya: (pub.payLinks as Record<string, string>).yagya || '',
  pay_link_consult: (pub.payLinks as Record<string, string>).consult || '',
  pay_link_tour: (pub.payLinks as Record<string, string>).tour || '',
  telegram_contact: pub.telegramContact as string,
  instagram_url: pub.instagramUrl as string
}
const HELP: Partial<Record<SettingKey, string>> = {
  pay_link_yagya: 'Кнопка «Оплатить ягью». Платёжная ссылка ЮKassa без фиксированной суммы.',
  pay_link_consult: 'Кнопка «Оплатить консультацию» на странице практик.',
  pay_link_tour: 'Кнопка «Оплатить сопровождение» на странице туров.'
}

onMounted(async () => {
  const { data, error } = await db.from('settings').select('key, value')
  if (error) return notify.fail(error)
  for (const row of data || []) {
    if (row.key in values.value) values.value[row.key as SettingKey] = row.value || ''
  }
})

async function submit() {
  for (const [k, v] of Object.entries(values.value)) {
    if (v && !/^https?:\/\//.test(v.trim())) {
      return notify.fail(new Error(`«${SETTING_KEYS[k as SettingKey]}»: ссылка должна начинаться с https://`))
    }
  }
  saving.value = true
  const now = new Date().toISOString()
  const { error } = await db.from('settings').upsert(
    Object.entries(values.value).map(([key, value]) => ({ key, value: value.trim(), updated_at: now }))
  )
  saving.value = false
  if (error) notify.fail(error)
  else notify.ok('Настройки сохранены')
}
</script>

<template>
  <div class="flex max-w-2xl flex-col gap-4">
    <AdminPageHead title="Настройки" description="Пустое поле — кнопка оплаты не показывается (или берётся значение из настроек сервера, если оно задано)." />
    <UCard>
      <form class="flex flex-col gap-5" @submit.prevent="submit">
        <UFormField
          v-for="(label, key) in SETTING_KEYS"
          :key="key"
          :label="label"
          :help="[HELP[key], !values[key] && ENV[key] ? `Сейчас: ${ENV[key]}` : ''].filter(Boolean).join(' ')"
        >
          <UInput v-model="values[key]" type="url" placeholder="https://" class="w-full" />
        </UFormField>
        <div>
          <UButton type="submit" :loading="saving">
            Сохранить
          </UButton>
        </div>
      </form>
    </UCard>
  </div>
</template>
