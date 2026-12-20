import {
  defineEventHandler,
  getCookie,
  getRouterParam,
  readBody,
  getHeader,
  createError
} from 'h3'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const backend = config.public.backendBase

  const productId = getRouterParam(event, 'productId')

  const token =
    getCookie(event, 'jwt') ||
    getCookie(event, 'auth_token')

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Not authenticated'
    })
  }

  // Origin check
  const origin = getHeader(event, 'origin')
  const host = getHeader(event, 'host')

  if (!origin || !host) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Origin required'
    })
  }

  let originUrl: URL

  try {
    originUrl = new URL(origin)
  } catch {
    throw createError({
      statusCode: 403,
      statusMessage: 'Invalid Origin'
    })
  }

  const expectedOrigin = `${getRequestProtocol(event)}://${host}`

  if (originUrl.origin !== expectedOrigin) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Cross-origin request denied'
    })
  }

  const body = await readBody(event)

  try {
    return await $fetch(
      `${backend}/user/learning-progress/${encodeURIComponent(productId!)}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body
      }
    )
  } catch (error: any) {
    throw createError({
      statusCode: error.response?.status || 500,
      statusMessage: 'Failed to update learning progress'
    })
  }
})