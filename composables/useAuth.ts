import type { NuxtApp } from '#app'

type AuthNuxtApp = NuxtApp & {
  _authFetchPromise?: Promise<void>
}

export const useAuth = () => {
  const user = useState<any>('user', () => null)
  const loading = useState<boolean>('auth_loading', () => false)
  const fetched = useState<boolean>('auth_fetched', () => false)

  const nuxtApp = useNuxtApp() as AuthNuxtApp

  const loggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  const fetchUser = async (force = false): Promise<void> => {
    // Already running: await the same request
    if (nuxtApp._authFetchPromise) {
      return nuxtApp._authFetchPromise
    }

    // Already fetched: no duplicate request
    if (!force && fetched.value) return

    const request = async () => {
      loading.value = true

      try {
        const headers = import.meta.server
          ? useRequestHeaders(['cookie'])
          : undefined

        const data = await $fetch<any>('/api/auth/me', {
          headers
        })

        user.value = data?.user || null
        fetched.value = true

      } catch (err: any) {
        if (err?.response?.status === 401) {
          user.value = null
          fetched.value = true
        } else {
          throw err
        }
      } finally {
        loading.value = false
      }
    }

    const promise = request()
    nuxtApp._authFetchPromise = promise

    try {
      await promise
    } finally {
      if (nuxtApp._authFetchPromise === promise) {
        nuxtApp._authFetchPromise = undefined
      }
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
    } catch {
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
    const data = await $fetch<any>('/api/auth/register', {
      method: 'POST',
      body: { email, password }
    })

    await fetchUser(true)
    return data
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