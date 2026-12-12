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

  const filename =
    getRouterParam(
      event,
      'filename'
    )

  const config =
    useRuntimeConfig()

  return await $fetch(
    `${config.public.backendBase}/files/${encodeURIComponent(filename)}`,
    {
      method: 'DELETE',

      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

})