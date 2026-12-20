import {
  defineEventHandler,
  getCookie,
  getRouterParam,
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

  try {
    return await $fetch(
      `${backend}/user/learning-progress/${encodeURIComponent(productId!)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )
  } catch (error: any) {
    throw createError({
      statusCode: error.response?.status || 500,
      statusMessage: 'Failed to load learning progress'
    })
  }
})