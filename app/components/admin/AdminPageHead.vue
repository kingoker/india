<script setup lang="ts">
defineProps<{ title: string, description?: string }>()
</script>

<template>
  <div class="mb-2 flex flex-wrap items-end justify-between gap-3">
    <div>
      <div class="font-serif text-3xl font-semibold">
        {{ title }}
      </div>
      <p v-if="description" class="text-sm text-muted">
        {{ description }}
      </p>
    </div>
    <div class="flex gap-2">
      <slot />
    </div>
  </div>
</template>
