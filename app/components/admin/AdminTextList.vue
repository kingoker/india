<script setup lang="ts">
/** Список строк: абзацы описания, пункты программы */
const model = defineModel<string[]>({ default: () => [] })
withDefaults(defineProps<{ placeholder?: string, rows?: number, addLabel?: string }>(), {
  placeholder: '',
  rows: 1,
  addLabel: 'Добавить'
})
function set(i: number, v: string) {
  const list = [...model.value]
  list[i] = v
  model.value = list
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <div v-for="(item, i) in model" :key="i" class="flex items-start gap-2">
      <UTextarea
        :model-value="item"
        :rows="rows"
        autoresize
        :placeholder="placeholder"
        class="flex-1"
        @update:model-value="set(i, String($event))"
      />
      <UButton icon="i-lucide-x" color="neutral" variant="ghost" @click="model = model.filter((_, k) => k !== i)" />
    </div>
    <div>
      <UButton size="sm" variant="soft" icon="i-lucide-plus" @click="model = [...model, '']">
        {{ addLabel }}
      </UButton>
    </div>
  </div>
</template>
