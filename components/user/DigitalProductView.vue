<template>
  <div>
  <v-row>

    <!-- LEFT: COURSE NAVIGATION -->
    <v-col cols="12" md="4">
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
        @click="selectedLesson = lesson"
      >
        <div class="font-semibold text-sm">
          {{ lesson.title }}
        </div>
        <div class="text-caption mt-1">
          <span v-if="lesson.type === 'video'">
            🎥 Videó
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

    <!-- LESSON NAVIGATION -->
<div
  v-if="selectedLesson"
  class="flex justify-between items-center gap-4 mt-8"
>

  <!-- PREVIOUS -->
  <v-btn
    color="primary"
    variant="outlined"
    prepend-icon="mdi-chevron-left"
    :disabled="!hasPreviousLesson"
    @click="previousLesson"
  >
    Előző lecke
  </v-btn>

  <!-- NEXT -->
  <v-btn
    color="primary"
    append-icon="mdi-chevron-right"
    :disabled="!hasNextLesson"
    @click="nextLesson"
  >
    Következő lecke
  </v-btn>

</div>
   
  </v-col>
  </v-row>
  </div>
</template>

<script setup>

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
const selectedLesson = ref(null)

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
onMounted(() => {
  selectedLesson.value =
    props.product.lessons?.find(
      lesson => lesson.type !== 'section'
    ) || null
})

// watch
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

</script>