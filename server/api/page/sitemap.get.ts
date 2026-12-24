// server/api/page/sitemap.get.ts

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()

  return await $fetch(`${config.public.backendBase}/page/sitemap`)
})