export default defineEventHandler(async (event) => {

  console.log('LIKE API CALLED')

  const config = useRuntimeConfig()

  const body = await readBody(event)

  console.log('BODY:', body)

  console.log(
    'TARGET:',
    `${config.public.backendBase}/posts/${body.id}/like`
  )

  try {

    const result = await $fetch(
      `${config.public.backendBase}/posts/${body.id}/like`,
      {
        method: 'POST'
      }
    )

    console.log(
      'BACKEND RESULT:',
      result
    )

    return result

  } catch (err) {

    console.error(
      'BACKEND ERROR:',
      err
    )

    throw err

  }

})