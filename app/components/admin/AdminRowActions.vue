<script setup lang="ts">
/** Кнопки строки списка: вверх/вниз, показать/скрыть, изменить, удалить */
defineProps<{ active?: boolean, first?: boolean, last?: boolean, toggle?: boolean }>()
const emit = defineEmits<{ up: [], down: [], toggle: [], edit: [], remove: [] }>()
const confirming = ref(false)
</script>

<template>
  <div class="flex shrink-0 items-center gap-1">
    <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-up" :disabled="first" aria-label="Выше" @click="emit('up')" />
    <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-arrow-down" :disabled="last" aria-label="Ниже" @click="emit('down')" />
    <UButton
      v-if="toggle !== false"
      size="xs"
      color="neutral"
      variant="ghost"
      :icon="active ? 'i-lucide-eye' : 'i-lucide-eye-off'"
      :aria-label="active ? 'Скрыть с сайта' : 'Показать на сайте'"
      @click="emit('toggle')"
    />
    <UButton size="xs" variant="soft" icon="i-lucide-pencil" @click="emit('edit')">
      Изменить
    </UButton>
    <UPopover v-model:open="confirming">
      <UButton size="xs" color="error" variant="ghost" icon="i-lucide-trash-2" aria-label="Удалить" />
      <template #content>
        <div class="flex flex-col gap-2 p-3 text-sm">
          Удалить безвозвратно?
          <div class="flex gap-2">
            <UButton size="xs" color="error" @click="confirming = false; emit('remove')">
              Удалить
            </UButton>
            <UButton size="xs" color="neutral" variant="ghost" @click="confirming = false">
              Отмена
            </UButton>
          </div>
        </div>
      </template>
    </UPopover>
  </div>
</template>
