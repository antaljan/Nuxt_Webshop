import {
  defineEventHandler,
  readBody,
  getCookie,
  createError
} from 'h3'

import jwt, { type JwtPayload } from 'jsonwebtoken'
import { useRuntimeConfig } from '#imports'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const backendBase = config.public.backendBase
  const token = getCookie(event, 'jwt')
  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Not authenticated'
    })
  }
  let userId: string
  try {
    const decoded = jwt.verify(
      token,
      config.jwtSecret
    ) as JwtPayload
    if (!decoded.id || typeof decoded.id !== 'string') {
      throw new Error('Invalid user ID')
    }
    userId = decoded.id
  } catch {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid authentication'
    })
  }
  const body = await readBody(event)
  if (!Array.isArray(body?.items) || body.items.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No items provided'
    })
  }
  try {
    return await $fetch(`${backendBase}/order/checkout`,
      {
        method: 'POST',
        body: {
          items: body.items,
          userId
        }
      }
    )
  } catch (err: any) {
    throw createError({
      statusCode: err.response?.status || 500,
      statusMessage: 'Checkout failed'
    })
  }
})