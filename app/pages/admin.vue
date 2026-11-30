<script setup lang="ts">
/** Оболочка админки: меню разделов, выход. Дочерние страницы — app/pages/admin/*. */
definePageMeta({ middleware: 'admin' })
useHead({ title: 'Админка', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const route = useRoute()
const { session, signOut } = useAdminAuth()
const isLogin = computed(() => route.path === '/admin/login')

const NAV = [
  { label: 'Обзор', icon: 'i-lucide-layout-dashboard', to: '/admin' },
  { label: 'Ягьи', icon: 'i-lucide-flame', to: '/admin/yagyi' },
  { label: 'Практики', icon: 'i-lucide-sparkles', to: '/admin/praktiki' },
  { label: 'Туры', icon: 'i-lucide-map', to: '/admin/tury' },
  { label: 'Отзывы', icon: 'i-lucide-message-square-quote', to: '/admin/otzyvy' },
  { label: 'Заявки', icon: 'i-lucide-inbox', to: '/admin/zayavki' },
  { label: 'Настройки', icon: 'i-lucide-settings', to: '/admin/nastroyki' }
]

async function logout() {
  await signOut()
  await navigateTo('/admin/login')
}
</script>

<template>
  <UApp :toaster="{ position: 'top-right' }">
    <div class="admin min-h-screen bg-default text-default" data-lenis-prevent>
      <NuxtPage v-if="isLogin" />
      <div v-else class="flex min-h-screen flex-col md:flex-row">
        <aside class="border-b border-default bg-elevated/50 md:w-56 md:shrink-0 md:border-r md:border-b-0">
          <div class="flex items-center justify-between gap-2 p-4">
            <NuxtLink to="/" target="_blank" class="font-serif text-xl font-semibold">
              Взгляд сверху
            </NuxtLink>
          </div>
          <UNavigationMenu
            :items="NAV"
            orientation="vertical"
            class="hidden px-2 md:flex"
          />
          <UNavigationMenu
            :items="NAV"
            orientation="horizontal"
            class="overflow-x-auto px-2 md:hidden"
          />
          <div class="hidden p-4 text-xs text-muted md:block">
            <div class="mb-2 truncate">
              {{ session?.user.email }}
            </div>
            <UButton size="xs" variant="outline" color="neutral" icon="i-lucide-log-out" @click="logout">
              Выйти
            </UButton>
          </div>
        </aside>
        <div class="min-w-0 flex-1 p-4 md:p-8">
          <NuxtPage />
        </div>
      </div>
    </div>
  </UApp>
</template>

<style scoped>
/* Изоляция от глобальных стилей витрины (main.css) */
.admin { font-family: var(--font-sans); }
.admin :deep(img) { max-width: none; }
</style>
