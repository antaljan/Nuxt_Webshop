export default defineEventHandler(async () => {
  const result = await $fetch<{
    ok: boolean
    items: Array<{
      loc: string
      lastmod?: string
    }>
  }>('/api/page/sitemap')

  return result.ok ? result.items : []
})