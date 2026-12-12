export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  const body = await readBody(event)

  const config = useRuntimeConfig()

  return await $fetch(
    `${config.public.backendBase}/products/${id}`,
    {
      method: 'PUT',
      body
    }
  )
})