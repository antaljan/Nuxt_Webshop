export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'jwt')

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized'
    })
  }

  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  return await $fetch(
    `${config.public.backendBase}/page/${id}/clone-language`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body
    }
  )
})
