export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const slug = getQuery(event).slug

  try {
    return await $fetch(
      `${config.public.backendBase}/page/by-path`,
      {
        query: { slug }
      }
    )
  } catch (error: any) {
    const status = error?.response?.status ?? error?.statusCode

    if (status === 404) {
      setResponseStatus(event, 404)
      return {
        ok: false,
        item: null,
        error: 'Page not found'
      }
    }

    throw error
  }
})