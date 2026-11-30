/** Закрывает /admin/*: нужна сессия Supabase Auth и запись в yagya.admins */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  if (to.path === '/admin/login') return
  const { isAdmin, refresh } = useAdminAuth()
  if (isAdmin.value !== true) {
    try {
      await refresh()
    } catch {
      isAdmin.value = false
    }
  }
  if (!isAdmin.value) return navigateTo({ path: '/admin/login', query: { next: to.fullPath } })
})
