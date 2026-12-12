export default defineEventHandler(async (event) => {

  const token = getCookie(
    event,
    'jwt'
  )

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Not authenticated'
    })
  }

  const config =
    useRuntimeConfig()

  return await $fetch(
    `${config.public.backendBase}/files`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

})