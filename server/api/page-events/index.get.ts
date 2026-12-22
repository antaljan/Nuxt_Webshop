// server/api/page-events/index.get.ts

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'jwt')

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized'
    })
  }

  const query = getQuery(event)

  return await $fetch(
    `${config.public.backendBase}/page-events`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`
      },
      query
    }
  )
})