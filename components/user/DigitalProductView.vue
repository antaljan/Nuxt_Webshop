<template>
  <div>

    <!-- LESSON LIST -->
    <v-card
      v-for="lesson in product.lessons"
      :key="lesson.id"
      class="mb-4 pa-4 cursor-pointer"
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
      <div class="font-semibold">
        {{ lesson.title }}
      </div>
      <div class="text-caption">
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
    <v-divider class="my-6" />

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
onMounted(() => {
  if (
    props.product?.lessons?.length
  ) {
    selectedLesson.value =
      props.product.lessons[0]
  }
})

// watch
watch(
  () => selectedLesson.value,
  async lesson => {
    if ( !lesson || lesson.type !== 'video') {
      secureVideoUrl.value = null
      loadingVideo.value = false
      return
    }
    const purchaseItem = props.relevantItems?.[0]
    if (!purchaseItem) {return}
    loadingVideo.value = true
    try {
      const res = await $fetch('/api/user/video-token',
            {
            query: {
                purchaseId: purchaseItem.purchaseId,
                itemId: purchaseItem._id,
                lessonId: lesson.id
            }
            }
        )
      secureVideoUrl.value = res.url
    } catch (err) {
      console.error('Video token error:', err)
    } finally {
      loadingVideo.value = false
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

</script>