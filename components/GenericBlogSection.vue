
<template>
  <section
    :id="sectionKey"
    class="py-20"
    :style="{
      backgroundColor: localContent.backgroundColor,
      color: localContent.textColor
    }"
  >
    <div class="container mx-auto px-4">

      <h2 class="text-3xl font-bold text-center mb-10">
        {{ displayTitle }}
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

        <!-- LEFT ARROW -->
        <button
          v-if="localContent.layout === 'carousel'"
          type="button"
          class="carousel-arrow left-0"
          :aria-label="t('$vuetify.carousel.prev') || 'Előző'"
          @click="scrollCarousel(-1)"
        >
          <span aria-hidden="true">‹</span>
        </button>

        <!-- CARDS -->
        <div
          ref="carousel"
          :class="
            localContent.layout === 'carousel'
              ? 'blog-carousel'
              : 'blog-grid'
          "
          :tabindex="localContent.layout === 'carousel' ? 0 : undefined"
          :aria-label="t('blog.allPosts')"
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

              <p
                v-if="post.subtitle"
                class="text-sm text-gray-600 mb-3"
              >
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
                {{ post.preview }}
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

        <!-- RIGHT ARROW -->
        <button
          v-if="localContent.layout === 'carousel'"
          type="button"
          class="carousel-arrow right-0"
          :aria-label="t('$vuetify.carousel.next') || 'Következő'"
          @click="scrollCarousel(1)"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <!-- VIEW ALL -->
      <div
        v-if="localContent.ctaLink && displayCtaText"
        class="text-center mt-10"
      >
        <NuxtLink
          :to="localContent.ctaLink"
          class="inline-flex items-center text-primary hover:underline font-semibold"
        >
          {{ displayCtaText }}
        </NuxtLink>
      </div>

    </div>
  </section>
  <div v-if="isAdmin" class="container mx-auto px-4 mt-4">

  <v-btn
    v-if="!editMode"
    size="small"
    @click="editMode = true"
  >
    Blog szekció szerkesztése
  </v-btn>

  <v-card v-else class="pa-5 mt-4">
    <v-card-title>Blog szekció beállításai</v-card-title>

    <v-text-field
      v-model="localContent.title"
      label="Szekció címe"
    />

    <v-select
      v-model="localContent.layout"
      :items="[
        { title: 'Carousel', value: 'carousel' },
        { title: 'Grid', value: 'grid' }
      ]"
      label="Megjelenítés"
    />

    <v-text-field
      v-model="localContent.ctaText"
      label="CTA felirat"
    />

    <v-text-field
      v-model="localContent.ctaLink"
      label="CTA link"
    />

    <div class="d-flex align-center ga-4 my-4">
      <label>Háttérszín</label>
      <input
        type="color"
        v-model="localContent.backgroundColor"
      />

      <label>Szövegszín</label>
      <input
        type="color"
        v-model="localContent.textColor"
      />
    </div>

    <v-card-actions>
      <v-btn color="success" @click="saveContent">
        Mentés
      </v-btn>

      <v-btn variant="outlined" @click="cancelEdit">
        Mégse
      </v-btn>
    </v-card-actions>
  </v-card>
</div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  sectionKey: {
    type: String,
    required: true
  },
  content: {
    type: Object,
    default: () => ({})
  }
})

const { locale, t } = useI18n()
const { user } = useAuth()
const isAdmin = computed(() => user.value?.role === 'admin')
const editMode = ref(false)
const localContent = ref({
  title: '',
  layout: 'carousel',
  ctaText: '',
  ctaLink: '/blog',
  backgroundColor: '#ffffff',
  textColor: '#2d3142'
})

watch(
  () => props.content,
  (value) => {
    localContent.value = {
      title: value?.title || '',
      layout: value?.layout || 'carousel',
      ctaText: value?.ctaText ?? '',
      ctaLink: value?.ctaLink ?? '/blog',
      backgroundColor: value?.backgroundColor || '#ffffff',
      textColor: value?.textColor || '#2d3142'
    }
  },
  { immediate: true }
)

const displayTitle = computed(() =>
  localContent.value.title || t('blog.latest')
)
const displayCtaText = computed(() =>
  localContent.value.ctaText || t('blog.viewAll')
)
const config = useRuntimeConfig()
const backendBase = config.public.backendBase

// SSR fetch
const { data, pending, error } = await useAsyncData(
  `blog-posts-${locale.value}`,
  () => $fetch(`${backendBase}/posts`, {
    params: { language: locale.value }
  }),
  {
    watch: [locale]
  }
)

const posts = computed(() =>
  Array.isArray(data.value) ? data.value : []
)

// Carousel
const carousel = ref(null)

function scrollCarousel(direction) {
  if (localContent.value.layout !== 'carousel') return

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

async function saveContent() {
  try {
    await $fetch(
      `/api/content/${props.sectionKey}/${locale.value}`,
      {
        method: 'PUT',
        body: {
          ...props.content,
          ...localContent.value
        }
      }
    )

    editMode.value = false

  } catch (err) {
    console.error('Blog section save failed:', err)
    alert('Hiba a blog szekció mentésekor')
  }
}

function cancelEdit() {
  const value = props.content || {}

  localContent.value = {
    title: value.title || '',
    layout: value.layout || 'carousel',
    ctaText: value.ctaText ?? '',
    ctaLink: value.ctaLink ?? '/blog',
    backgroundColor: value.backgroundColor || '#ffffff',
    textColor: value.textColor || '#2d3142'
  }

  editMode.value = false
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

.blog-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.blog-grid .blog-card {
  min-width: 0;
  width: 100%;
  flex: initial;
}

@media (max-width: 959px) {
  .blog-carousel .blog-card {
    flex-basis: calc((100% - 20px) / 2);
  }

  .blog-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 599px) {
  .blog-carousel .blog-card {
    flex-basis: 100%;
  }

  .blog-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .blog-carousel {
    scroll-behavior: auto;
  }
}
</style>