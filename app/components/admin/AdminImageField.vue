<script setup lang="ts">
/** Картинка: превью + загрузка в Storage или ссылка вручную (/images/... тоже можно) */
const model = defineModel<string>({ default: '' })
const props = withDefaults(defineProps<{ folder?: string, accept?: string }>(), { folder: 'misc', accept: 'image/*' })

const input = ref<HTMLInputElement | null>(null)
const busy = ref(false)
const notify = useAdminNotify()

async function onFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  busy.value = true
  try {
    model.value = await uploadMedia(file, props.folder)
  } catch (err) {
    notify.fail(err)
  } finally {
    busy.value = false
    if (input.value) input.value.value = ''
  }
}
</script>

<template>
  <div class="flex items-start gap-3">
    <div class="size-20 shrink-0 overflow-hidden rounded-md border border-default bg-elevated">
      <img v-if="model && !model.endsWith('.mp4')" :src="model" alt="" class="size-full object-cover">
      <div v-else class="flex size-full items-center justify-center text-muted">
        <UIcon :name="model ? 'i-lucide-film' : 'i-lucide-image'" class="size-6" />
      </div>
    </div>
    <div class="flex min-w-0 flex-1 flex-col gap-2">
      <UInput v-model="model" placeholder="Ссылка или загрузите файл" class="w-full" />
      <div class="flex gap-2">
        <UButton size="sm" variant="soft" icon="i-lucide-upload" :loading="busy" @click="input?.click()">
          Загрузить
        </UButton>
        <UButton v-if="model" size="sm" variant="ghost" color="neutral" icon="i-lucide-x" @click="model = ''">
          Убрать
        </UButton>
      </div>
      <input ref="input" type="file" :accept="accept" class="hidden" @change="onFile">
    </div>
  </div>
</template>
