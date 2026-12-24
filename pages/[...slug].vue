<template>

  <div v-if="pending">
    Betöltés...
  </div>

  <div v-else-if="!page">
    <h1>Az oldal nem található</h1>
  </div>

  <PageRenderer
    v-else
    :page="page"
    :is-admin="isAdmin"
  />

</template>

<script setup>

import { useAuth } from '@/composables/useAuth'
import { useBrand } from '@/composables/useBrand'

const route = useRoute()

const slug = computed(() => {
  const value = route.params.slug
  if (!value) {
    return ''
  }
  return Array.isArray(value)
    ? value.join('/')
    : value
})

const isAdmin = computed(
  () => user.value?.role === 'admin'
)

const {
  settings: brand,
  loadBrand
} = useBrand()

const {
  user,
  fetchUser
} = useAuth()

await Promise.all([
  fetchUser(),
  loadBrand()
])

const effectiveSlug =
  computed(() => {

    if (
      brand.value?.maintenanceMode &&
      !isAdmin.value
    ) {
      return 'commingSoon'
    }

    return slug.value

})

const {
  data,
  pending,
  error
} = await useAsyncData(

  () => `page-${effectiveSlug.value}`,

  async () => {

    return await $fetch(
      '/api/page/by-path',
      {
        query: {
          slug: effectiveSlug.value
        }
      }
    )

  }

)

const page = computed(
  () => data.value?.item
)

const { locale } = useI18n()

if (import.meta.server) {
  if (error.value?.statusCode === 404 || (!error.value && !page.value)) {
    setResponseStatus(404)
  }
}

const baseUrl = 'https://antaligyongyi.hu'

const canonicalUrl = computed(() => {
  const path = route.path === '/'
    ? '/'
    : route.path.replace(/\/+$/, '')

  return `${baseUrl}${path}`
})

const hreflangPath = computed(() => {
  const path = route.path
    .replace(/^\/(en|de|hu)(?=\/|$)/, '')
    .replace(/\/+$/, '')

  return path || '/'
})

useHead(() => {
  if (!page.value || brand.value?.maintenanceMode) {
    return { link: [] }
  }

  const path = hreflangPath.value
  const suffix = path === '/' ? '' : path

  return {
    link: [
      {
        rel: 'canonical',
        href: canonicalUrl.value
      },
      {
        rel: 'alternate',
        hreflang: 'hu-HU',
        href: `${baseUrl}${path}`
      },
      {
        rel: 'alternate',
        hreflang: 'en-US',
        href: `${baseUrl}/en${suffix}`
      },
      {
        rel: 'alternate',
        hreflang: 'de-DE',
        href: `${baseUrl}/de${suffix}`
      },
      {
        rel: 'alternate',
        hreflang: 'x-default',
        href: `${baseUrl}${path}`
      }
    ]
  }
})

//
// SEO
//

useSeoMeta({

  title: () =>

    page.value?.seo?.[
      locale.value
    ]?.title

    ||

    page.value?.name

    ||

    '',

  description: () =>

    page.value?.seo?.[
      locale.value
    ]?.description

    ||

    '',

  ogTitle: () =>

    page.value?.seo?.[
      locale.value
    ]?.title

    ||

    page.value?.name

    ||

    '',

  ogDescription: () =>

    page.value?.seo?.[
      locale.value
    ]?.description

    ||

    '',

  twitterTitle: () =>

    page.value?.seo?.[
      locale.value
    ]?.title

    ||

    page.value?.name

    ||

    '',

  twitterDescription: () =>

    page.value?.seo?.[
      locale.value
    ]?.description

    ||

    ''

})

//
// PAGE VIEW TRACKING
//

const lastTrackedPath = ref(null)

watch(
  [
    () => route.fullPath,
    page,
    pending,
    isAdmin
  ],
  async () => {
    if (!import.meta.client) return
    if (pending.value) return
    if (isAdmin.value) return
    if (error.value || !page.value?._id) return

    // Maintenance mode: ne számoljuk
    if (brand.value?.maintenanceMode) return

    const currentPath = route.path

    // Prevent duplicate tracking
    if (lastTrackedPath.value === currentPath) return

    lastTrackedPath.value = currentPath

    try {
      await $fetch('/api/page-stats/view', {
        method: 'POST',
        body: {
          pageId: page.value._id
        }
      })
    } catch (err) {
      console.warn('[PAGE VIEW TRACKING]', err)
    }
  },
  {
    immediate: true
  }
)

</script>