// server/api/page-events/index.post.ts

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'jwt')

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized'
    })
  }

  const body = await readBody(event)

  return await $fetch(
    `${config.public.backendBase}/page-events`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body
    }
  )
})