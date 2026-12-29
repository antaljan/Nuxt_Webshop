<template>
    <NuxtLayout :name="selectedLayout">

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
  </NuxtLayout>
</template>

<script setup>
import { useAuth } from '@/composables/useAuth'
import { useBrand } from '@/composables/useBrand'

const route = useRoute()
const { locale } = useI18n()

const { settings: brand, loadBrand } = useBrand()
const { user, fetchUser } = useAuth()

const slug = computed(() => {
  const value = route.params.slug
  if (!value) return ''
  return Array.isArray(value) ? value.join('/') : value
})

const isAdmin = computed(() => user.value?.role === 'admin')

const effectiveSlug = computed(() => {
  if (brand.value?.maintenanceMode && !isAdmin.value) {
    return 'commingSoon'
  }
  return slug.value
})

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

// Initialize the data dependencies before fetching the page.
await Promise.all([
  fetchUser(),
  loadBrand()
])

const { data, pending, error } = await useAsyncData(
  () => `page-${effectiveSlug.value}`,
  () => $fetch('/api/page/by-path', {
    query: { slug: effectiveSlug.value }
  })
)

const page = computed(() => data.value?.item)

const selectedLayout = computed(() => {
  return ['landing', 'leadmagnet'].includes(page.value?.pageType)
    ? 'lead'
    : 'default'
})

definePageMeta({
  layout: false
})

// Preserve server-side 404 behavior.
if (import.meta.server) {
  if (error.value?.statusCode === 404 || (!error.value && !page.value)) {
    setResponseStatus(404)
  }
}

useHead(() => {
  if (!page.value || brand.value?.maintenanceMode) {
    return { link: [] }
  }

  const path = hreflangPath.value
  const suffix = path === '/' ? '' : path

  return {
    link: [
      { rel: 'canonical', href: canonicalUrl.value },
      { rel: 'alternate', hreflang: 'hu-HU', href: `${baseUrl}${path}` },
      { rel: 'alternate', hreflang: 'en-US', href: `${baseUrl}/en${suffix}` },
      { rel: 'alternate', hreflang: 'de-DE', href: `${baseUrl}/de${suffix}` },
      { rel: 'alternate', hreflang: 'x-default', href: `${baseUrl}${path}` }
    ]
  }
})

useSeoMeta({
  title: () => page.value?.seo?.[locale.value]?.title || page.value?.name || '',
  description: () => page.value?.seo?.[locale.value]?.description || '',
  ogTitle: () => page.value?.seo?.[locale.value]?.title || page.value?.name || '',
  ogDescription: () => page.value?.seo?.[locale.value]?.description || '',
  twitterTitle: () => page.value?.seo?.[locale.value]?.title || page.value?.name || '',
  twitterDescription: () => page.value?.seo?.[locale.value]?.description || ''
})

// Page-view tracking is client-only.
if (import.meta.client) {
  const lastTrackedPath = ref(null)

  watch(
    [
      () => route.fullPath,
      page,
      pending,
      isAdmin
    ],
    async () => {
      if (pending.value || isAdmin.value) return
      if (error.value || !page.value?._id) return
      if (brand.value?.maintenanceMode) return

      const currentPath = route.path
      if (lastTrackedPath.value === currentPath) return

      lastTrackedPath.value = currentPath

      try {
        await $fetch('/api/page-stats/view', {
          method: 'POST',
          body: { pageId: page.value._id }
        })
      } catch (err) {
        console.warn('[PAGE VIEW TRACKING]', err)
      }
    },
    { immediate: true }
  )
}
</script>