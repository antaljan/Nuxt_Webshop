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

      <v-text-field
        v-model="lesson.title"
        label="Lecke címe"
        variant="outlined"
      />

      <v-select
        v-model="lesson.type"
        :items="lessonTypes"
        item-title="title"
        item-value="value"
        label="Lecke típusa"
        variant="outlined"
      />

      <v-text-field
        v-if="lesson.type === 'video'"
        v-model="lesson.videoUrl"
        label="Bunny Stream URL"
        variant="outlined"
      />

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

    </v-card>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import FileLibraryPicker from '~/components/admin/FileLibraryPicker.vue'

const lessonTypes = [
  {
    title: 'Videó',
    value: 'video'
  },
  {
    title: 'PDF',
    value: 'pdf'
  }
]

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits([
  'update:modelValue'
])

const lessons = computed({
  get: () => props.modelValue,
  set: value => emit(
    'update:modelValue',
    value
  )
})

function addLesson() {
  lessons.value.push({
    title: '',
    type: 'video',

    videoUrl: '',

    downloadableFiles: [],

    htmlContent: ''
  })
}

function removeLesson(index) {
  lessons.value.splice(index, 1)
}
</script>
