<script setup lang="ts">
/**
 * Оплата онлайн по платёжной ссылке ЮKassa (без фиксированной суммы).
 * Клиент вводит сумму, которую согласовал с экспертом. Ссылки задаются в админке (Настройки),
 * запасной вариант — PAY_LINK_* в .env; если ссылки для этого типа услуги нет, блок не выводится.
 */
const props = withDefaults(defineProps<{
  kind: 'yagya' | 'consult' | 'tour'
  /** dark — на тёмном фоне (финал страниц), light — на светлой плашке */
  tone?: 'dark' | 'light'
}>(), { tone: 'dark' })

const links = useSiteSettings().payLinks
const href = computed(() => links[props.kind])

const LABEL: Record<typeof props.kind, string> = {
  yagya: 'Оплатить ягью',
  consult: 'Оплатить консультацию',
  tour: 'Оплатить сопровождение'
}
</script>

<template>
  <div v-if="href" class="pay-note" :data-tone="tone">
    <a class="pay-link" :href="href" target="_blank" rel="noopener">
      {{ LABEL[kind] }}<AppIcon name="arrow" :sw="2" />
    </a>
    <p class="pay-hint">
      Уже согласовали стоимость с экспертом? Оплатите онлайн через ЮKassa — сумму вы вводите сами.
      Оплачивая, вы принимаете
      <NuxtLink to="/docs/terms">
        условия
      </NuxtLink>.
    </p>
  </div>
</template>
