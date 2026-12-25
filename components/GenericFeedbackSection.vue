<template>
  <section :id="sectionKey" class="py-20 bg-background text-text">
    <div class="container mx-auto">

      <!-- TITLE -->
      <h2 class="text-3xl font-bold text-center mb-10">
        {{ t('feedback.title') }}
        <span class="inline-block animate-pulse text-red-500 text-3xl ml-2">❤️</span>
      </h2>

<!-- FEEDBACK CAROUSEL -->
<div
  v-if="feedbacks?.length"
  class="relative"
>
  <button
    type="button"
    class="feedback-arrow left-0"
    :aria-label="t('$vuetify.carousel.prev')"
    @click="scrollFeedback(-1)"
  >
    <span aria-hidden="true">‹</span>
  </button>

  <div
    ref="feedbackCarousel"
    class="feedback-carousel"
    tabindex="0"
    :aria-label="t('feedback.title')"
  >
    <article
      v-for="item in feedbacks"
      :key="item._id"
      class="feedback-card"
    >
      <h3 class="font-bold text-lg mb-3">
        {{ item.name }}
      </h3>

      <div class="scrollable-text">
        <div v-html="item.content"></div>
      </div>
    </article>
  </div>

  <button
    type="button"
    class="feedback-arrow right-0"
    :aria-label="t('$vuetify.carousel.next')"
    @click="scrollFeedback(1)"
  >
    <span aria-hidden="true">›</span>
  </button>
</div>
      
      <!-- ADMIN BUTTON -->
      <div v-if="isAdmin" class="text-center mt-8">
        <v-btn color="primary" @click="goAdmin">
          Admin Feedbacks
        </v-btn>
      </div>

      <!-- PUBLIC FEEDBACK TOGGLE BUTTON -->
      <div class="text-center mt-8">
        <v-btn
          color="secondary"
          variant="outlined"
          @click="showForm = !showForm"
        >
          {{ showForm ? t('feedback.form.hide') : t('feedback.form.open') }}
        </v-btn>
      </div>

      <!-- PUBLIC FEEDBACK FORM -->
      <div v-if="showForm" class="mt-12 max-w-xl mx-auto">
        <v-card class="pa-4">
          <h3 class="text-xl font-bold mb-4 text-center">
            {{ t('feedback.leaveFeedback') }}
          </h3>
          <v-form @submit.prevent="submitFeedback">
            <v-text-field
              v-model="form.name"
              :label="t('feedback.form.name')"
              required
            />
            <v-textarea
              v-model="content"
              :label="t('feedback.form.content')"
              rows="4"
              required
              :rules="[v => !!v && v.length >= 20 || t('feedback.form.tooShort')]"
            />
            <div class="my-3">
              <span>{{ t('feedback.form.rating') }}:</span>
              <v-rating v-model="form.rating" color="amber" />
            </div>
            <!-- Honeypot -->
            <input v-model="form.website" type="text" style="display:none;" />
            <!-- button row   -->
            <v-row class="mt-4" dense>
              <v-col cols="6">
                <v-btn
                  color="grey"
                  variant="text"
                  block
                  @click="showForm = false"
                >
                  {{ t('feedback.form.cancel') }}
                </v-btn>
              </v-col>
            <v-col cols="6">
              <v-btn
                color="primary"
                block
                :disabled="!isContentValid || loading"
                @click="submitFeedback"
              >
                {{ t('feedback.form.submit') }}
              </v-btn>
            </v-col>
            </v-row>
          </v-form>
          <v-alert
            v-if="success"
            type="success"
            class="mt-4"
          >
            {{ t('feedback.form.success') }}
          </v-alert>
          <v-alert
            v-if="error"
            type="error"
            class="mt-4"
          >
            {{ error }}
          </v-alert>
        </v-card>
      </div>

    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuth } from '@/composables/useAuth'
import { useRouter } from 'vue-router'

const showForm = ref(false)

const props = defineProps({
  sectionKey: { type: String, required: true },
  slug: { type: String, required: false }
})

/* ---------------------------
   I18N (MUSS GANZ OBEN SEIN!)
--------------------------- */
const { locale, t } = useI18n()

/* ---------------------------
   AUTH
--------------------------- */
const { user } = useAuth()
const isAdmin = computed(() => user.value?.role === 'admin')

/* ---------------------------
   ROUTER
--------------------------- */
const router = useRouter()
const goAdmin = () => router.push('/admin/feedbacks')

/* ---------------------------
   RUNTIME CONFIG
--------------------------- */
const config = useRuntimeConfig()
const backendBase = config.public.backendBase

/* ---------------------------
   PUBLIC FORM STATE
--------------------------- */
const loading = ref(false)
const success = ref(false)
const error = ref(null)

const content = ref('')
const isContentValid = computed(() => {
  return content.value.trim().length >= 20
})

const form = reactive({
  name: '',
  content: '',
  rating: 5,
  language: locale.value,      // jetzt OK
  slug: props.slug || null,
  website: ''                  // honeypot
})

/* ---------------------------
   LOAD FEEDBACKS
--------------------------- */
const { data: feedbacks, refresh } = await useAsyncData(
  () => `feedbacks-${locale.value}-${props.slug || 'all'}`,
  () =>
    $fetch(`${backendBase}/feedbacks`, {
      params: {
        language: locale.value,
        status: 'published',
        slug: props.slug || undefined
      }
    })
)

/* ---------------------------
   LANGUAGE CHANGE
--------------------------- */
watch(locale, () => {
  form.language = locale.value   // wichtig!
  refresh()
})

/* ---------------------------
   CSS CAROUSEL NAVIGATION
--------------------------- */
const feedbackCarousel = ref(null)

function scrollFeedback(direction) {
  const element = feedbackCarousel.value
  if (!element) return

  const card = element.querySelector('.feedback-card')
  if (!card) return

  const gap = parseFloat(getComputedStyle(element).columnGap) || 0
  const distance = card.getBoundingClientRect().width + gap

  element.scrollBy({
    left: direction * distance,
    behavior: 'smooth'
  })
}

/* ---------------------------
   SUBMIT FEEDBACK
--------------------------- */

const submitFeedback = async () => {
  form.content = content.value
  loading.value = true
  error.value = null

  try {
    const res = await $fetch(`${backendBase}/feedbacks/new`, {
      method: 'POST',
      body: form
    })

    if (res.success) {
      success.value = true
      form.name = ''
      form.content = ''
      form.rating = 5
      content.value = ''
    }

  } catch (e) {
    error.value = e?.data?.error || 'Hiba történt'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.feedback-carousel {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;
  padding: 12px 4px 20px;
}

.feedback-carousel::-webkit-scrollbar {
  display: none;
}

.feedback-card {
  flex: 0 0 calc((100% - 48px) / 4);
  min-width: 0;
  height: 320px;
  padding: 16px;
  border-radius: 12px;
  background: white;
  color: #2d3142;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
  scroll-snap-align: start;
  overflow: hidden;
}

.scrollable-text {
  max-height: 260px;
  overflow-y: auto;
  padding-right: 8px;
}

.feedback-arrow {
  position: absolute;
  top: 45%;
  transform: translateY(-50%);
  z-index: 2;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: white;
  color: #29459e;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
  font-size: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

@media (max-width: 1279px) {
  .feedback-card {
    flex-basis: calc((100% - 32px) / 3);
  }
}

@media (max-width: 959px) {
  .feedback-card {
    flex-basis: calc((100% - 16px) / 2);
  }
}

@media (max-width: 599px) {
  .feedback-card {
    flex-basis: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .feedback-carousel {
    scroll-behavior: auto;
  }
}
</style>
