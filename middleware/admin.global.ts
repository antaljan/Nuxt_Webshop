// middleware/admin.global.ts
// Global admin route protection for Nuxt 4

export default defineNuxtRouteMiddleware(async (to) => {
  // Only protect /admin and /admin/* routes
  const isAdminRoute =
    to.path === '/admin' ||
    to.path.startsWith('/admin/')

  if (!isAdminRoute) return

  const { user, loggedIn, isAdmin, fetchUser } = useAuth()

  await fetchUser()
  
  // Not authenticated
  if (!loggedIn.value) {
    return navigateTo(
      `/login?redirect=${encodeURIComponent(to.fullPath)}`,
      { replace: true }
    )
  }

  // Authenticated but not admin
  if (!isAdmin.value) {
    return navigateTo('/user', { replace: true })
  }
})