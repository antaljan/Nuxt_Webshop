<template>
  <div class="flex flex-col gap-4">

    <div class="flex justify-between items-center">
      <h2 class="text-xl font-semibold">
        Leckék
      </h2>

      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="addLesson"
      >
        Lecke hozzáadása
      </v-btn>
    </div>

    <v-alert
      v-if="!lessons.length"
      type="info"
      variant="tonal"
    >
      Még nincs lecke létrehozva.
    </v-alert>

    <v-card
      v-for="(lesson, index) in lessons"
      :key="lesson.id || index"
      class="pa-4"
    >

      <!-- LESSON HEADER -->
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">
          Lecke {{ index + 1 }}
        </h3>

        <v-btn
          icon="mdi-delete"
          color="red"
          variant="text"
          @click="removeLesson(index)"
        />
      </div>

      <!-- LESSON TITLE -->
      <v-text-field
        v-model="lesson.title"
        label="Lecke címe"
        variant="outlined"
      />

      <!-- LESSON TYPE SELECTOR -->
      <v-select
        v-model="lesson.type"
        :items="lessonTypes"
        item-title="title"
        item-value="value"
        label="Lecke típusa"
        variant="outlined"
        @update:model-value="onLessonTypeChanged(lesson)"
      />

      <!-- VIDEO URL INPUT -->
      <v-text-field
        v-if="lesson.type === 'video'"
        v-model="lesson.videoUrl"
        label="Bunny Stream URL"
        variant="outlined"
      />

      <!-- PDF FILE SELECTOR -->
      <div
        v-if="lesson.type === 'pdf'"
        class="mt-4"
      >
        <FileLibraryPicker
          v-model="lesson.downloadableFiles[0]"
        />
        <v-alert
          v-if="lesson.downloadableFiles?.[0]"
          type="success"
          variant="tonal"
          class="mt-4"
        >
          {{ lesson.downloadableFiles[0] }}
        </v-alert>
      </div>

      <!-- HTML CONTENT EDITOR -->
      <RichTextEditor
        v-if="lesson.type === 'html'"
        v-model="lesson.htmlContent"
      />

    </v-card>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import FileLibraryPicker from '~/components/admin/FileLibraryPicker.vue'
import RichTextEditor from '~/components/editor/RichTextEditor.vue'

// LESSON TYPES
const lessonTypes = [
  {
    title: 'Videó',
    value: 'video'
  },
  {
    title: 'PDF',
    value: 'pdf'
  },
  {
  title: 'HTML',
  value: 'html'
}
]

// PROPS & EMITS
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits([
  'update:modelValue'
])

// LESSONS COMPUTED PROPERTY
const lessons = computed({
  get: () => props.modelValue,
  set: value => emit(
    'update:modelValue',
    value
  )
})

// Functions to add lessons
function addLesson() {
  lessons.value.push({
    title: '',
    type: 'video',

    videoUrl: null,

    downloadableFiles: [],

    htmlContent: ''
  })
}
// Function to remove a lesson by index
function removeLesson(index) {
  lessons.value.splice(index, 1)
}
// Function to handle lesson type change
function onLessonTypeChanged(lesson) {
      lesson.downloadableFiles = []
      lesson.htmlContent = ''
      lesson.videoUrl = null
}
</script>
