<script setup lang="ts">
const route = useRoute()
const { signIn } = useAdminAuth()

const email = ref('')
const password = ref('')
const busy = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await signIn(email.value.trim(), password.value)
    await navigateTo((route.query.next as string) || '/admin')
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center p-4">
    <UCard class="w-full max-w-sm">
      <template #header>
        <div class="font-serif text-2xl font-semibold">
          Вход в админку
        </div>
        <p class="text-sm text-muted">
          Взгляд сверху
        </p>
      </template>
      <form class="flex flex-col gap-4" @submit.prevent="submit">
        <UFormField label="Email">
          <UInput v-model="email" type="email" autocomplete="username" required class="w-full" />
        </UFormField>
        <UFormField label="Пароль">
          <UInput v-model="password" type="password" autocomplete="current-password" required class="w-full" />
        </UFormField>
        <UAlert v-if="error" color="error" variant="soft" :title="error" />
        <UButton type="submit" block :loading="busy">
          Войти
        </UButton>
      </form>
    </UCard>
  </div>
</template>
