// server/api/page-stats/view.post.ts

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()

  const body = await readBody(event)

  return await $fetch(
    `${config.public.backendBase}/page-stats/view`,
    {
      method: 'POST',
      body: {
        pageId: body?.pageId
      }
    }
  )
})