
<template>
  <section :id="sectionKey" class="py-20">
    <div class="container mx-auto px-4">

      <h2 class="text-3xl font-bold text-center mb-10">
        {{ t('blog.latest') }}
      </h2>

      <div v-if="pending" class="text-center text-gray-500">
        {{ t('blog.loading') }}
      </div>

      <div v-else-if="error" class="text-center text-red-500">
        {{ t('blog.error') }}
      </div>

      <div v-else-if="posts.length === 0" class="text-center text-gray-500">
        {{ t('blog.empty') }}
      </div>

      <div v-else class="relative">

        <button
          type="button"
          class="carousel-arrow left-0"
          :aria-label="t('$vuetify.carousel.prev') || 'Előző'"
          @click="scrollCarousel(-1)"
        >
          <span aria-hidden="true">‹</span>
        </button>

        <div
          ref="carousel"
          class="blog-carousel"
          tabindex="0"
          aria-label="t('$vuetify.admin.blog.listTitle')"
        >
          <article
            v-for="post in posts"
            :key="post._id"
            class="blog-card rounded-xl shadow bg-background text-text"
          >
            <img
              v-if="post.image"
              :src="post.image"
              :alt="post.title"
              loading="lazy"
              decoding="async"
              width="400"
              height="170"
              class="blog-image"
            />

            <div class="p-4 flex flex-col flex-1">
              <h3 class="font-bold text-lg mb-2">
                {{ post.title }}
              </h3>

              <p v-if="post.subtitle" class="text-sm text-gray-600 mb-3">
                {{ post.subtitle }}
              </p>

              <div class="text-sm text-gray-500 mb-3">
                <span>{{ post.author }}</span>
                <span class="mx-2">·</span>
                <time :datetime="post.date || post.createdAt">
                  {{ formatDate(post.date || post.createdAt) }}
                </time>
              </div>

              <p class="text-sm flex-1 line-clamp-4">
                {{ getPreview(post.content) }}
              </p>

              <NuxtLink
                :to="`/blog/${post.slug}`"
                class="text-blue-600 font-semibold hover:underline mt-4"
              >
                {{ t('blog.readMore') }}
              </NuxtLink>
            </div>
          </article>
        </div>

        <button
          type="button"
          class="carousel-arrow right-0"
          :aria-label="t('$vuetify.carousel.next') || 'Következő'"
          @click="scrollCarousel(1)"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <div class="text-center mt-10">
        <NuxtLink
          to="/blog"
          class="inline-flex items-center text-primary hover:underline font-semibold"
        >
          {{ t('blog.viewAll') }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

defineProps({
  sectionKey: { type: String, required: true }
})

const { locale, t } = useI18n()
const config = useRuntimeConfig()
const backendBase = config.public.backendBase

const { data, pending, error, refresh } = await useAsyncData(
  () => `blog-posts-${locale.value}`,
  () => $fetch(`${backendBase}/posts`, {
    params: { language: locale.value }
  })
)

watch(locale, () => refresh())

const posts = computed(() =>
  Array.isArray(data.value) ? data.value : []
)

const carousel = ref(null)

function scrollCarousel(direction) {
  const element = carousel.value
  if (!element) return

  const card = element.querySelector('.blog-card')
  if (!card) return

  const gap = parseFloat(getComputedStyle(element).columnGap) || 0
  const distance = card.getBoundingClientRect().width + gap

  element.scrollBy({
    left: direction * distance,
    behavior: 'smooth'
  })
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString()
}

function getPreview(text) {
  if (!text) return ''
  const plain = text.replace(/<[^>]+>/g, ' ').trim()
  return plain.length <= 150
    ? plain
    : plain.slice(0, 150) + '...'
}
</script>

<style scoped>
.blog-carousel {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;
  padding: 12px 4px 20px;
}

.blog-carousel::-webkit-scrollbar {
  display: none;
}

.blog-card {
  flex: 0 0 calc((100% - 40px) / 3);
  min-width: 0;
  display: flex;
  flex-direction: column;
  scroll-snap-align: start;
  overflow: hidden;
}

.blog-image {
  width: 100%;
  height: 170px;
  object-fit: contain;
}

.carousel-arrow {
  position: absolute;
  top: 45%;
  transform: translateY(-50%);
  z-index: 2;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: white;
  color: #29459e;
  box-shadow: 0 2px 8px rgba(0,0,0,.18);
  font-size: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

@media (max-width: 959px) {
  .blog-card {
    flex-basis: calc((100% - 20px) / 2);
  }
}

@media (max-width: 599px) {
  .blog-card {
    flex-basis: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .blog-carousel {
    scroll-behavior: auto;
  }
}
</style>