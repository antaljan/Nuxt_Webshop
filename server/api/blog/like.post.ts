export default defineEventHandler(async (event) => {

  console.log('BLOG LIKE CALLED')

  const config = useRuntimeConfig()

  const body = await readBody(event)

  return await $fetch(
    `${config.public.backendBase}/posts/${body.id}/like`,
    {
      method: 'POST'
    }
  )
})