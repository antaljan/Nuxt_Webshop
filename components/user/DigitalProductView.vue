<template>
  <div>
    <!-- LEARNING PROGRESS -->
    <div
      v-if="progressLoaded && actualLessons.length"
      class="mb-6"
    >
      <div class="flex justify-between items-center mb-2">
        <span class="text-sm font-semibold">
          Tanulási előrehaladás
        </span>
        <span class="text-sm">
          {{ completedCount }} / {{ actualLessons.length }}
          lecke ({{ progressPercent }}%)
        </span>
      </div>
      <v-progress-linear
        :model-value="progressPercent"
        color="success"
        height="10"
        rounded
      />
    </div>
  <v-row>

    <!-- LEFT: COURSE NAVIGATION -->
    <v-col cols="12" md="4">
    <!-- MOBILE NAVIGATION TOGGLE -->
      <v-btn
        class="d-md-none mb-4 mobile-lesson-btn"
        color="primary"
        variant="outlined"
        block
        :aria-expanded="mobileNavigationOpen"
        @click="mobileNavigationOpen = !mobileNavigationOpen"
      >
        <v-icon start>
          mdi-format-list-bulleted
        </v-icon>
        <span class="mobile-lesson-title">
          {{ selectedLesson?.title || 'Tananyag tartalma' }}
        </span>
        <v-icon end>
          {{ mobileNavigationOpen ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
        </v-icon>
      </v-btn>

    <div :class="mobileNavigationOpen ? '' : 'd-none d-md-block'">
    <div
      v-for="section in lessonSections"
      :key="section.id"
      class="mb-6"
    >
      <!-- SECTION TITLE -->
      <h3
        v-if="section.title"
        class="text-lg font-bold mb-3"
      >
        {{ section.title }}
      </h3>
      <!-- LESSONS -->
      <v-card
        v-for="lesson in section.lessons"
        :key="lesson.id"
        class="mb-2 pa-3 cursor-pointer"
        :color="
          selectedLesson?.id === lesson.id
            ? 'primary'
            : undefined
        "
        :variant="
          selectedLesson?.id === lesson.id
            ? 'tonal'
            : 'elevated'
        "
        @click="selectLesson(lesson)"
      >
        <div class="font-semibold text-sm">
          {{ lesson.title }}
        </div>
        <v-icon
          v-if="completedLessons.includes(lesson.id)"
          color="success"
          size="small"
          class="ml-2"
        >
          mdi-check-circle
        </v-icon>
        <div class="text-caption mt-1">
          <span v-if="lesson.type === 'video'">
            🎥 Videó
          </span>
          <span v-else-if="lesson.type === 'audio'">
            🎧 Hanganyag
          </span>
          <span v-else-if="lesson.type === 'pdf'">
            📄 PDF
          </span>
          <span v-else-if="lesson.type === 'html'">
            📝 HTML
          </span>
        </div>
      </v-card>
    </div>
    </div>
    </v-col>

    <!-- RIGHT: LESSON CONTENT -->
    <v-col cols="12" md="8">

    <!-- ACTIVE LESSON -->
    <div v-if="selectedLesson">
      <h3 class="text-xl font-bold mb-4">
        {{ selectedLesson.title }}
      </h3>
           <!-- VIDEO -->
        <div v-if="selectedLesson.type === 'video'">
            <div
                style="
                    position:relative;
                    padding-top:56.25%;
                "
            >
                <iframe
                    v-if="secureVideoUrl"
                    :src="secureVideoUrl"
                    loading="lazy"
                    allowfullscreen
                    style="
                        border:none;
                        position:absolute;
                        top:0;
                        left:0;
                        width:100%;
                        height:100%;
                    "
            />
            <div
                v-else-if="loadingVideo"
                class="absolute inset-0 d-flex align-center justify-center"
            >
                <v-progress-circular
                    indeterminate
                    color="primary"
                />
            </div>
            </div>
        </div>

        <!-- AUDIO -->
        <div v-else-if="selectedLesson.type === 'audio'">
          <v-card class="pa-5" variant="outlined">
            <div class="flex items-center gap-2 mb-4">
              <v-icon color="primary">
                mdi-headphones
              </v-icon>
              <span class="font-semibold">
                Hangtananyag
              </span>
            </div>

            <div
              v-if="loadingAudio"
              class="d-flex justify-center py-6"
            >
              <v-progress-circular
                indeterminate
                color="primary"
              />
            </div>

            <audio
              v-else-if="secureAudioUrl"
              :key="selectedLesson.id"
              :src="secureAudioUrl"
              controls
              preload="metadata"
              class="w-full"
            >
              A böngésződ nem támogatja a hanglejátszást.
            </audio>

            <v-alert
              v-else
              type="warning"
              variant="tonal"
            >
              A hanganyag jelenleg nem érhető el.
            </v-alert>
          </v-card>
        </div>

        <!-- PDF -->
        <div v-else-if="selectedLesson.type === 'pdf'">
            <v-card class="pa-4">
              <div class="font-semibold mb-4">
                Letölthető anyag
              </div>
                <v-btn
                    color="primary"
                    prepend-icon="mdi-file-pdf-box"
                    @click="downloadPdf(selectedLesson.downloadableFiles[0])"
                >
                    PDF megnyitása
                </v-btn>
                <div
                    v-if="selectedLesson.downloadableFiles?.length"
                    class="mt-4 text-caption"
                >
                    {{ selectedLesson.downloadableFiles[0] }}
                </div>
            </v-card>
        </div>

        <!-- HTML -->
        <div v-else-if="selectedLesson.type === 'html'">
            <v-card
              class="pa-4"
            >
                <div
                    class="prose max-w-none"
                    v-html="selectedLesson.htmlContent"
                />
            </v-card>
        </div>

    </div>
<!-- LESSON COMPLETION -->
<div
  v-if="selectedLesson"
  class="flex justify-end mt-6"
>
  <v-btn
    :color="isLessonCompleted ? 'success' : 'primary'"
    :variant="isLessonCompleted ? 'outlined' : 'tonal'"
    :prepend-icon="
      isLessonCompleted
        ? 'mdi-check-circle'
        : 'mdi-check-circle-outline'
    "
    :loading="savingCompletion"
    :disabled="!progressLoaded || savingCompletion"
    @click="toggleLessonCompletion"
  >
    {{ isLessonCompleted
      ? 'Teljesítés visszavonása'
      : 'Lecke teljesítve'
    }}
  </v-btn>
</div>
<!-- LESSON NAVIGATION -->
<div
  v-if="selectedLesson"
  class="flex justify-between items-center gap-2 mt-8"
>
  <!-- PREVIOUS -->
  <v-btn
    color="primary"
    variant="outlined"
    prepend-icon="mdi-chevron-left"
    :disabled="!hasPreviousLesson"
    @click="previousLesson"
  >
    <span class="d-none d-sm-inline">
      Előző lecke
    </span>
    <span class="d-sm-none">
      Előző
    </span>
  </v-btn>

  <!-- NEXT -->
  <v-btn
    color="primary"
    append-icon="mdi-chevron-right"
    :disabled="!hasNextLesson"
    @click="nextLesson"
  >
    <span class="d-none d-sm-inline">
      Következő lecke
    </span>
    <span class="d-sm-none">
      Következő
    </span>
  </v-btn>
</div>
   
  </v-col>
  </v-row>
  </div>
</template>

<script setup>
import { useDisplay } from 'vuetify'

const display = useDisplay()

// PROPS
const props = defineProps({
  product: {
    type: Object,
    required: true
  },
  relevantItems: {
    type: Array,
    default: () => []
  }
})

// STATEs
const secureVideoUrl = ref(null)
const loadingVideo = ref(false)
const secureAudioUrl = ref(null)
const loadingAudio = ref(false)
const selectedLesson = ref(null)
const progressLoaded = ref(false)
const loadingProgress = ref(false)
const savingProgress = ref(false)
const completedLessons = ref([])
const savingCompletion = ref(false)

const isLessonCompleted = computed(() => {
  const lessonId = selectedLesson.value?.id

  return !!lessonId &&
    completedLessons.value.includes(lessonId)
})

// computed lessonSection
const lessonSections = computed(() => {
  const sections = []
  let currentSection = null
  for (const lesson of props.product.lessons || []) {
    if (lesson.type === 'section') {
      currentSection = {
        id: lesson.id,
        title: lesson.title,
        lessons: []
      }
      sections.push(currentSection)
    } else {
      if (!currentSection) {
        currentSection = {
          id: 'default',
          title: '',
          lessons: []
        }
        sections.push(currentSection)
      }
      currentSection.lessons.push(lesson)
    }
  }
  return sections
})

// Actual learning lessons (sections excluded)
const actualLessons = computed(() =>
  (props.product.lessons || []).filter(
    lesson => lesson.type !== 'section'
  )
)
// progress calculation
const completedCount = computed(() =>
  actualLessons.value.filter(lesson =>
    completedLessons.value.includes(lesson.id)
  ).length
)
const progressPercent = computed(() => {
  const total = actualLessons.value.length
  if (!total) return 0
  return Math.round(
    (completedCount.value / total) * 100
  )
})

// Currently selected lesson index
const currentLessonIndex = computed(() =>
  actualLessons.value.findIndex(
    lesson => lesson.id === selectedLesson.value?.id
  )
)

// Navigation availability
const hasPreviousLesson = computed(() =>
  currentLessonIndex.value > 0
)

const hasNextLesson = computed(() =>
  currentLessonIndex.value >= 0 &&
  currentLessonIndex.value < actualLessons.value.length - 1
)

// onMounted
onMounted(async () => {
  loadingProgress.value = true
  try {
    const progress = await $fetch(`/api/user/learning-progress/${props.product._id}`)
    completedLessons.value = Array.isArray(progress.completedLessons)
      ? progress.completedLessons
      : []
    const lastLesson = actualLessons.value.find(lesson => lesson.id === progress.lastLessonId)
    selectedLesson.value = lastLesson || actualLessons.value[0] || null
  } catch (err) {
    console.error('Learning progress load error:', err)
    // Fallback: first real lesson
    selectedLesson.value =
      actualLessons.value[0] || null
  } finally {
    progressLoaded.value = true
    loadingProgress.value = false
  }
})

// watch for video-token
watch(
  () => selectedLesson.value,
  async (lesson, _previousLesson, onCleanup) => {
    // Invalidate previous request results
    let cancelled = false
    onCleanup(() => {
      cancelled = true
    })
    // Reset previous video state
    secureVideoUrl.value = null
    loadingVideo.value = false
    if (!lesson || lesson.type !== 'video') {
      return
    }
    const purchaseItem = props.relevantItems?.[0]
    if (!purchaseItem) return
    loadingVideo.value = true
    try {
      const res = await $fetch('/api/user/video-token', {
        query: {
          purchaseId: purchaseItem.purchaseId,
          itemId: purchaseItem._id,
          lessonId: lesson.id
        }
      })
      // Ignore outdated responses
      if (cancelled) return
      secureVideoUrl.value = res.url
    } catch (err) {
      if (!cancelled) {
        console.error('Video token error:', err)
      }
    } finally {
      if (!cancelled) {
        loadingVideo.value = false
      }
    }
  },
  {
    immediate: true
  }
)

// Watch for secure audio token
watch(
  [
    () => selectedLesson.value?.id,
    () => props.relevantItems?.[0]?.purchaseId,
    () => props.relevantItems?.[0]?._id
  ],
  async (_values, _oldValues, onCleanup) => {
    let cancelled = false

    onCleanup(() => {
      cancelled = true
    })

    secureAudioUrl.value = null
    loadingAudio.value = false

    const lesson = selectedLesson.value

    if (!lesson || lesson.type !== 'audio') {
      return
    }

    const purchaseItem = props.relevantItems?.[0]
    if (!purchaseItem) return

    loadingAudio.value = true

    try {
      const res = await $fetch('/api/user/audio-token', {
        query: {
          purchaseId: String(purchaseItem.purchaseId),
          itemId: String(purchaseItem._id),
          lessonId: lesson.id
        }
      })

      if (cancelled) return

      secureAudioUrl.value = res.url
    } catch (err) {
      if (!cancelled) {
        console.error('Audio token error:', err)
      }
    } finally {
      if (!cancelled) {
        loadingAudio.value = false
      }
    }
  },
  { immediate: true }
)

// watch for leassons progress
watch(
  () => selectedLesson.value?.id,
  (lessonId) => {
    if (!progressLoaded.value || !lessonId) return

    saveLastLesson(lessonId)
  }
)

// DOWNLOAD PDF
async function downloadPdf(file) {
  try {
    const config =
      useRuntimeConfig()
    const purchaseItem =
      props.relevantItems.find(
        item =>
          item.downloadableFiles &&
          item.downloadableFiles.includes(file)
      ) ||
      props.relevantItems[0]
    if (!purchaseItem) {
      alert(
        'Nincs érvényes vásárlás ehhez a fájlhoz.'
      )
      return
    }
    const res = await $fetch(
      '/api/user/pdf-token',
      {
        query: {
          purchaseId:
            String(
              purchaseItem.purchaseId
            ),
          file
        }
      }
    )
    const downloadUrl =
      `${config.public.backendBase}${res.url.replace('/api', '')}`
    window.open(
      downloadUrl,
      '_blank'
    )
  } catch (err) {
    console.error(
      'Download error:',
      err
    )
  }
}

// Navigate to previous lesson
function previousLesson() {
  if (!hasPreviousLesson.value) return

  selectedLesson.value =
    actualLessons.value[currentLessonIndex.value - 1]
}

// Navigate to next lesson
function nextLesson() {
  if (!hasNextLesson.value) return

  selectedLesson.value =
    actualLessons.value[currentLessonIndex.value + 1]
}

// Mobile lesson navigation
const mobileNavigationOpen = ref(false)

function selectLesson(lesson) {
  selectedLesson.value = lesson
  mobileNavigationOpen.value = false
}

// Save last leasson
async function saveLastLesson(lessonId) {
  if (!progressLoaded.value || !lessonId) return
  savingProgress.value = true
  try {
    await $fetch(
      `/api/user/learning-progress/${props.product._id}`,
      {
        method: 'PATCH',
        body: {
          lastLessonId: lessonId
        }
      }
    )
  } catch (err) {
    console.error('Learning progress save error:', err)
  } finally {
    savingProgress.value = false
  }
}

// leasson complet/uncomplet
async function toggleLessonCompletion() {
  const lessonId = selectedLesson.value?.id
  if (
    !progressLoaded.value ||
    !lessonId ||
    savingCompletion.value
  ) {
    return
  }
  const completed = !completedLessons.value.includes(lessonId)
  savingCompletion.value = true
  try {
    const progress = await $fetch(
      `/api/user/learning-progress/${props.product._id}`,
      {
        method: 'PATCH',
        body: {
          lessonId,
          completed
        }
      }
    )
    completedLessons.value = Array.isArray(progress.completedLessons)
      ? progress.completedLessons
      : []
  } catch (err) {
    console.error('Lesson completion error:', err)
  } finally {
    savingCompletion.value = false
  }
}

</script>
<style scoped>
.mobile-lesson-btn {
  max-width: 100%;
  min-width: 0;
  text-transform: none;
}

.mobile-lesson-title {
  display: block;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
  font-size: 0.8rem;
}
</style>