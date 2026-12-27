<template>
  <div class="flex flex-col gap-4">

    <!-- HEADER -->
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

    <!-- EMPTY STATE -->
    <v-alert
      v-if="!lessons.length"
      type="info"
      variant="tonal"
    >
      Még nincs lecke létrehozva.
    </v-alert>

    <!-- LESSON CARDS -->
    <v-card
      v-for="(lesson, index) in lessons"
      :key="lesson.id ?? lesson"
      class="pa-4 lesson-card"
      :class="{ 'lesson-drag-over': dragOverIndex === index && draggedIndex !== index }"
      @dragover.prevent="onDragOver(index, $event)"
      @drop.prevent="onDrop(index)"
    >

<!-- LESSON HEADER -->
<div class="flex justify-between items-center mb-4">

  <div class="flex items-center gap-2 min-w-0">

    <!-- DRAG HANDLE -->
    <v-btn
      icon="mdi-drag"
      variant="text"
      size="small"
      draggable="true"
      aria-label="Lecke áthúzása"
      class="drag-handle"
      @dragstart="onDragStart(index, $event)"
      @dragend="onDragEnd"
    />

    <!-- LESSON NUMBER + TITLE -->
    <div class="flex items-center gap-2 min-w-0">

<h3 class="text-lg font-semibold whitespace-nowrap">
  {{ lesson.type === 'section'
      ? 'Szakasz'
      : `Lecke ${getLessonNumber(index)}`
  }}
</h3>

      <span
        v-if="isCollapsed(lesson)"
        class="text-sm opacity-70 truncate"
      >
        {{ lesson.title || 'Névtelen lecke' }}
      </span>

    </div>

  </div>

  <div class="flex items-center">

    <!-- MOVE UP -->
    <v-btn
      icon="mdi-arrow-up-bold"
      variant="text"
      size="small"
      :disabled="index === 0"
      aria-label="Lecke feljebb mozgatása"
      @click="moveLesson(index, -1)"
    />

    <!-- MOVE DOWN -->
    <v-btn
      icon="mdi-arrow-down-bold"
      variant="text"
      size="small"
      :disabled="index === lessons.length - 1"
      aria-label="Lecke lejjebb mozgatása"
      @click="moveLesson(index, 1)"
    />

    <v-divider vertical class="mx-2"/>

    <!-- COLLAPSE / EXPAND -->
    <v-btn
      :icon="isCollapsed(lesson) ? 'mdi-unfold-more-horizontal' : 'mdi-unfold-less-horizontal'"
      variant="text"
      size="small"
      :aria-label="isCollapsed(lesson) ? 'Lecke kinyitása' : 'Lecke becsukása'"
      @click="toggleLesson(lesson)"
    />

    <!-- DELETE -->
    <v-btn
      icon="mdi-delete"
      color="red"
      variant="text"
      size="small"
      aria-label="Lecke törlése"
      @click="removeLesson(index)"
    />

  </div>
</div>
<!-- COLLAPSIBLE LESSON CONTENT -->
<div v-show="!isCollapsed(lesson)">
<!-- LESSON / SECTION TITLE -->
<v-text-field
  v-model="lesson.title"
  :label="
    lesson.type === 'section'
      ? 'Szakasz címe'
      : 'Lecke címe'
  "
  variant="outlined"
/>

      <!-- LESSON TYPE -->
      <v-select
        v-model="lesson.type"
        :items="lessonTypes"
        item-title="title"
        item-value="value"
        label="Lecke típusa"
        variant="outlined"
        @update:model-value="onLessonTypeChanged(lesson)"
      />

      <!-- VIDEO -->
      <v-text-field
        v-if="lesson.type === 'video'"
        v-model="lesson.videoUrl"
        label="Bunny Stream URL"
        variant="outlined"
      />

      <!-- AUDIO -->
      <v-text-field
        v-if="lesson.type === 'audio'"
        v-model="lesson.audioPath"
        label="Bunny Storage audio fájl útvonala"
        placeholder="audiofire_jolly-bells_original.mp3"
        hint="Csak a relatív fájlútvonalat add meg, CDN URL nélkül."
        persistent-hint
        variant="outlined"
      />

      <!-- PDF -->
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

      <!-- HTML -->
      <RichTextEditor
        v-if="lesson.type === 'html'"
        v-model="lesson.htmlContent"
      />
      </div>
    </v-card>

  </div>
</template>

<script setup>
import { computed, ref, shallowRef, toRaw } from 'vue'

import FileLibraryPicker from '~/components/admin/FileLibraryPicker.vue'
import RichTextEditor from '~/components/editor/RichTextEditor.vue'

// LESSON TYPES
const lessonTypes = [
  {
    title: 'Videó',
    value: 'video'
  },
  {
    title: 'Hanganyag',
    value: 'audio'
  },
  {
    title: 'PDF',
    value: 'pdf'
  },
  {
    title: 'HTML',
    value: 'html'
  },
  {
    title: 'Szakasz / Section',
    value: 'section'
  }
]

// PROPS & EMITS
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue'])

// LESSONS
const lessons = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

// DRAG STATE
const draggedIndex = ref(null)
const dragOverIndex = ref(null)

// ADD LESSON
function addLesson() {
  const newLesson = {
    title: '',
    type: 'video',
    videoUrl: null,
    audioPath: null,
    downloadableFiles: [],
    htmlContent: ''
  }

  lessons.value = [
    ...lessons.value,
    newLesson
  ]
}

// REMOVE LESSON
function removeLesson(index) {
  lessons.value = lessons.value.filter(
    (_, i) => i !== index
  )
}

// LESSON TYPE CHANGE
function onLessonTypeChanged(lesson) {
  lesson.downloadableFiles = []
  lesson.htmlContent = ''
  lesson.videoUrl = null
  lesson.audioPath = null
}

// MOVE LESSON UP / DOWN
function moveLesson(index, direction) {
  const targetIndex = index + direction

  if (
    targetIndex < 0 ||
    targetIndex >= lessons.value.length
  ) {
    return
  }

  const updated = [...lessons.value]

  const [movedLesson] = updated.splice(index, 1)

  updated.splice(targetIndex, 0, movedLesson)

  lessons.value = updated
}

// DRAG START
function onDragStart(index, event) {
  draggedIndex.value = index
  dragOverIndex.value = null

  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

// DRAG OVER
function onDragOver(index, event) {
  if (draggedIndex.value === null) return

  dragOverIndex.value = index

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
}

// DROP
function onDrop(targetIndex) {
  const sourceIndex = draggedIndex.value

  if (
    sourceIndex === null ||
    sourceIndex === targetIndex
  ) {
    onDragEnd()
    return
  }

  const updated = [...lessons.value]

  const [movedLesson] = updated.splice(sourceIndex, 1)

  updated.splice(targetIndex, 0, movedLesson)

  lessons.value = updated

  onDragEnd()
}

// DRAG END
function onDragEnd() {
  draggedIndex.value = null
  dragOverIndex.value = null
}

// open&close of leassons
const collapsedLessons = shallowRef(new Set())

function isCollapsed(lesson) {
  return collapsedLessons.value.has(toRaw(lesson))
}

function toggleLesson(lesson) {
  const rawLesson = toRaw(lesson)

  const updated = new Set(collapsedLessons.value)

  if (updated.has(rawLesson)) {
    updated.delete(rawLesson)
  } else {
    updated.add(rawLesson)
  }

  collapsedLessons.value = updated
}

function getLessonNumber(index) {
  return lessons.value
    .slice(0, index + 1)
    .filter(lesson => lesson.type !== 'section')
    .length
}

</script>

<style scoped>
.lesson-card {
  transition: border-color 0.2s ease;
  border: 2px solid transparent;
}

.lesson-drag-over {
  border-color: rgb(var(--v-theme-primary));
}

.drag-handle {
  cursor: grab;
}

.drag-handle:active {
  cursor: grabbing;
}
</style>