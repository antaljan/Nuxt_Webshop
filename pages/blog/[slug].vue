<template>
  <section class="py-20 container mx-auto max-w-3xl px-5 sm:px-6">

    <!-- LOADING -->
    <div v-if="pending" class="text-center text-gray-500">
      {{ t('blog.loading') }}
    </div>

    <!-- ERROR -->
    <div v-else-if="error" class="text-center text-red-500">
      {{ t('blog.error') }}
    </div>

    <!-- CONTENT -->
    <article v-else>

      <!-- TITLE -->
      <h1 class="text-4xl font-bold mb-4">
        {{ post.title }}
      </h1>

      <!-- META -->
      <p class="text-gray-600 mb-6 flex items-center">
        <v-icon small class="mr-1">mdi-account</v-icon>
        {{ post.author }}

        <v-icon small class="ml-4 mr-1">mdi-calendar</v-icon>
        {{ formatDate(post.date || post.createdAt) }}
      </p>

      <!-- IMAGE -->
      <v-img
        v-if="post.image"
        :src="post.image"
        height="350"
        class="rounded-xl mb-8"
      />

      <!-- CONTENT HTML -->
      <div
        v-html="post.content"
        class="prose max-w-none"
      ></div>

      <!-- BLOG ACTIONS -->
      <div
        class="flex items-center gap-4 mt-8 mb-8"
      >
        <v-btn
          variant="text"
          color="red"
          prepend-icon="mdi-heart"
          @click="likePost"
        >
          {{ likes }}
        </v-btn>
        <v-btn
          variant="text"
          prepend-icon="mdi-share"
          @click="sharePost"
        >
          Megosztás
        </v-btn>

      </div>

      <!-- BACK LINK -->
      <NuxtLink
        to="/blog"
        class="inline-block mt-10 text-blue-600 font-semibold hover:underline"
      >
        ← {{ t('blog.backToList') }}
      </NuxtLink>

    </article>

  </section>
</template>

<script setup>
import { useBlog } from '~/composables/useBlog'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { locale, t } = useI18n()
const blog = useBlog()

/* ---------------------------
   SSR FETCH SINGLE POST
--------------------------- */
const slug = computed(() => {
  const value = route.params.slug
  return Array.isArray(value) ? value[0] : value
})

const { data, pending, error } = await useAsyncData(
  `blog-${slug.value}-${locale.value}`,
  () => blog.getPostBySlug(slug.value),
  {
    watch: [slug, locale]
  }
)

/* ---------------------------
   POST
--------------------------- */
const post = computed(() => data.value || {})
if (import.meta.server) {
  if (error.value?.statusCode === 404) {
    setResponseStatus(404)
  }
}

/* ---------------------------
   likes
--------------------------- */
const likes = computed(() => post.value.likes ?? 0)

/* ---------------------------
   HELPERS
--------------------------- */
function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString()
}

/* ---------------------------
   SEO META
--------------------------- */
/* ---------------------------
   SEO META
--------------------------- */
useHead(() => {
  if (error.value || !data.value?._id) {
    return {}
  }

  const p = post.value

  const url = `https://antaligyongyi.hu${route.path}`

  // Unified description
  const plainContent = (p.content || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const description =
    p.subtitle?.trim() ||
    plainContent.slice(0, 160)

  const image = p.image || undefined

  return {
    title: p.title,

    link: [
      {
        rel: 'canonical',
        href: url
      }
    ],

    meta: [
      // Standard SEO
      {
        name: 'description',
        content: description
      },

      // Open Graph
      {
        property: 'og:title',
        content: p.title
      },
      {
        property: 'og:description',
        content: description
      },
      {
        property: 'og:type',
        content: 'article'
      },
      {
        property: 'og:url',
        content: url
      },
      {
        property: 'og:locale',
        content:
          locale.value === 'hu' ? 'hu_HU' :
          locale.value === 'en' ? 'en_US' :
          'de_DE'
      },

      // Twitter Card
      {
        name: 'twitter:card',
        content: 'summary_large_image'
      },
      {
        name: 'twitter:title',
        content: p.title
      },
      {
        name: 'twitter:description',
        content: description
      },

      ...(image
        ? [
            {
              property: 'og:image',
              content: image
            },
            {
              name: 'twitter:image',
              content: image
            }
          ]
        : [])
    ],

    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: p.title,
          description,
          ...(image ? { image: [image] } : {}),
          author: {
            '@type': 'Person',
            name: p.author
          },
          datePublished: p.date || p.createdAt,
          dateModified:
            p.updatedAt ||
            p.date ||
            p.createdAt,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': url
          }
        })
      }
    ]
  }
})

// Like post function
async function likePost() {
  try {
    const result = await $fetch('/api/blog/like',
      {
        method: 'POST',
        body: {
          id: post.value._id
        }
      }
    )
    if (data.value) {
      data.value = {
        ...data.value,
        likes: result.likes
      }
    }
    } catch (err) {
      console.error(
        'Like error',
       err
     )
  }
}

// share post function
async function sharePost() {
  const url =
    window.location.href
  try {
    if (navigator.share) {
      await navigator.share({
        title: post.value.title,
        url
      })
      return
    }
    await navigator.clipboard.writeText(
      url
    )
    alert(
      'Link a vágólapra másolva.'
    )
  } catch (err) {
    console.error(
      'Share error',
      err
    )
  }
}
</script>

<style>
/* Global blog typography override */

.prose {
  @apply text-gray-800 leading-relaxed;
}

/* Headings */
.prose h1 {
  @apply text-4xl font-extrabold text-primary mb-6;
}

.prose h2 {
  @apply text-3xl font-bold text-primary mt-10 mb-4;
}

.prose h3 {
  @apply text-2xl font-semibold text-primary mt-8 mb-3;
}

/* Paragraphs */
.prose p {
  @apply mb-6 text-lg;
}

/* Links */
.prose a {
  @apply text-primary font-semibold underline decoration-2 underline-offset-4
         transition-colors hover:text-primary;
}

/* Images */
.prose img {
  @apply my-8 rounded-xl shadow-md;
}

/* Blockquotes */
.prose blockquote {
  @apply border-l-4 border-primary pl-6 italic my-6 text-gray-700 bg-gray-50 py-4 rounded-md;
}

/* Ordered & unordered lists */
.prose ul,
.prose ol {
  @apply my-6 ml-6;
}

.prose li {
  @apply mb-2;
}

/* Code blocks */
.prose pre {
  @apply bg-gray-900 text-gray-100 p-5 rounded-xl shadow-inner overflow-x-auto my-6;
}

/* Inline code */
.prose code {
  @apply bg-gray-200 px-1.5 py-0.5 rounded text-primary;
}
</style>
