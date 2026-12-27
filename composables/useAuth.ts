export const useAuth = () => {
  const user = useState<any>('user', () => null)
  const loading = useState<boolean>('auth_loading', () => false)
  const fetched = useState<boolean>('auth_fetched', () => false)

  const loggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  const fetchUser = async (force = false) => {
    // Ha már lefutott a lekérdezés (akár vendégként, akár belépve), vagy épp folyamatban van, nem hívjuk újra
    if (!force && (fetched.value || loading.value)) return

    loading.value = true
    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const data = await $fetch<any>('/api/auth/me', { headers })

      user.value = data?.user || null
      fetched.value = true
    } catch (err: any) {
      if (err?.response?.status === 401) {
        user.value = null
        fetched.value = true
      }
    } finally {
      loading.value = false
    }
  }

  const login = async (email: string, password: string) => {
    loading.value = true
    try {
      const data = await $fetch<any>('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      })

      if (data?.user) {
        user.value = data.user
        fetched.value = true
      } else {
        await fetchUser(true)
      }
      return true
    } catch (e) {
      throw new Error('Login failed')
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    fetched.value = true
  }

  const register = async (email: string, password: string) => {
    try {
      const data = await $fetch<any>('/api/auth/register', {
        method: 'POST',
        body: { email, password }
      })
      await fetchUser(true)
      return data
    } catch (e) {
      throw e
    }
  }

  return {
    user,
    loading,
    loggedIn,
    isAdmin,
    login,
    logout,
    fetchUser,
    register
  }
}
