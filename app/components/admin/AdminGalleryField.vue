<script setup lang="ts">
/** Галерея: несколько картинок, загрузка пачкой, порядок стрелками */
const model = defineModel<string[]>({ default: () => [] })
const props = withDefaults(defineProps<{ folder?: string }>(), { folder: 'gallery' })

const input = ref<HTMLInputElement | null>(null)
const busy = ref(false)
const notify = useAdminNotify()

async function onFiles(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files || [])
  if (!files.length) return
  busy.value = true
  try {
    const urls: string[] = []
    for (const f of files) urls.push(await uploadMedia(f, props.folder))
    model.value = [...model.value, ...urls]
  } catch (err) {
    notify.fail(err)
  } finally {
    busy.value = false
    if (input.value) input.value.value = ''
  }
}

function move(i: number, dir: -1 | 1) {
  const j = i + dir
  if (j < 0 || j >= model.value.length) return
  const list = [...model.value]
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  model.value = list
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <div v-if="model.length" class="grid grid-cols-3 gap-2 sm:grid-cols-4">
      <div v-for="(src, i) in model" :key="src + i" class="group relative aspect-square overflow-hidden rounded-md border border-default">
        <img :src="src" alt="" class="size-full object-cover">
        <div class="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1 opacity-0 transition group-hover:opacity-100">
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-chevron-left" class="text-white" @click="move(i, -1)" />
          <UButton size="xs" color="error" variant="ghost" icon="i-lucide-trash-2" class="text-white" @click="model = model.filter((_, k) => k !== i)" />
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-chevron-right" class="text-white" @click="move(i, 1)" />
        </div>
      </div>
    </div>
    <div>
      <UButton size="sm" variant="soft" icon="i-lucide-images" :loading="busy" @click="input?.click()">
        Добавить фото
      </UButton>
    </div>
    <input ref="input" type="file" accept="image/*" multiple class="hidden" @change="onFiles">
  </div>
</template>
