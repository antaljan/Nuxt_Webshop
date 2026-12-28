// server/api/images/[filename].delete.ts

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const backendBase = config.public.backendBase

  const token = getCookie(event, 'jwt')
  const { filename } = event.context.params!

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Authentication required'
    })
  }

  return await $fetch(
    `${backendBase}/images/${encodeURIComponent(filename)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
})