import {
  defineEventHandler,
  createError,
  getHeader,
  getRouterParam
} from 'h3'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  if (!id || !/^[a-f\d]{24}$/i.test(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid user ID'
    })
  }

  const config = useRuntimeConfig()

  try {
    return await $fetch(
      `${config.public.backendBase}/user/logs/${id}`,
      {
        headers: {
          cookie: getHeader(event, 'cookie') || ''
        }
      }
    )
  } catch (err: any) {
    throw createError({
      statusCode: err?.response?.status || 500,
      statusMessage: 'Unable to load user logs'
    })
  }
})