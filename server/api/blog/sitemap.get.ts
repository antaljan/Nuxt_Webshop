// server/api/blog/sitemap.get.ts

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()

  return await $fetch(`${config.public.backendBase}/posts/sitemap`)
})