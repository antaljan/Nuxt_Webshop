import { defineEventHandler, createError, getHeader, getQuery } from 'h3'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const backend = config.public.backendBase

  const query = getQuery(event)

  const { purchaseId, itemId, lessonId } = query

  if (
    typeof purchaseId !== 'string' ||
    typeof itemId !== 'string' ||
    typeof lessonId !== 'string' ||
    !purchaseId ||
    !itemId ||
    !lessonId
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing or invalid audio parameters'
    })
  }

  try {
    return await $fetch<{ url: string }>(
      `${backend}/user/audio-token`,
      {
        headers: {
          cookie: getHeader(event, 'cookie') || ''
        },
        query: {
          purchaseId,
          itemId,
          lessonId
        }
      }
    )
  } catch (error: any) {
    throw createError({
      statusCode:
        error?.response?.status ||
        error?.statusCode ||
        500,
      statusMessage: 'Audio token request failed'
    })
  }
})