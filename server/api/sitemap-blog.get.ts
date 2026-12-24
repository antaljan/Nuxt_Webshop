// server/api/sitemap-blog.get.ts

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()

  const result = await $fetch<{
    ok: boolean
    items: Array<{
      loc: string
      lastmod?: string
    }>
  }>(`${config.public.backendBase}/posts/sitemap`)

  if (!result.ok) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Failed to load blog sitemap'
    })
  }

  return result.items
})