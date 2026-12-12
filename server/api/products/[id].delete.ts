export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  const config = useRuntimeConfig()

  return await $fetch(
    `${config.public.backendBase}/products/${id}`,
    {
      method: 'DELETE'
    }
  )
})