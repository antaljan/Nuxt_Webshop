export default defineEventHandler(
  async (event) => {

    const config = useRuntimeConfig()

    const body =
      await readBody(event)

    return await $fetch(
      `${config.public.backendBase}/posts/${body.id}/like`,
      {
        method: 'POST'
      }
    )

  }
)