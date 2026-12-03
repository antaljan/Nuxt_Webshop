<template>

  <v-dialog
    v-model="model"
    max-width="700"
  >

    <v-card>

      <v-card-title>
        😀 Emoji kiválasztása
      </v-card-title>

      <v-card-text>

        <v-text-field
          v-model="search"
          density="compact"
          prepend-inner-icon="mdi-magnify"
          label="Keresés"
          hide-details
          class="mb-4"
        />

        <div
          class="
            grid
            grid-cols-5
            md:grid-cols-8
            gap-2
            max-h-[400px]
            overflow-y-auto
          "
        >

          <v-btn
            v-for="item in filteredEmojis"
            :key="item.emoji"
            variant="text"
            size="large"
            @click="selectEmoji(item.emoji)"
          >

            {{ item.emoji }}

          </v-btn>

        </div>

      </v-card-text>

      <v-card-actions>

        <v-spacer />

        <v-btn
          variant="text"
          @click="close"
        >
          Bezárás
        </v-btn>

      </v-card-actions>

    </v-card>

  </v-dialog>

</template>

<script setup lang="ts">

import {computed, ref} from 'vue'
import {editorEmojis} from '@/composables/editor/useEmojiLibrary'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits([
  'update:modelValue',
  'select'
])

// Model
const model = computed({
  get: () => props.modelValue,

  set: value =>
    emit(
      'update:modelValue',
      value
    )
})

// Search
const search = ref('')

// Emoji list


// Filtered emojis
const filteredEmojis =
  computed(() => {

    if (!search.value) {
      return editorEmojis
    }

    const q =
      search.value.toLowerCase()

    return editorEmojis.filter(
        e =>
        e.emoji.includes(q)
        ||
        e.keywords.some(
          keyword =>
            keyword
            .toLowerCase()
            .includes(q)
        )
    )

})

// Select emoji
function selectEmoji(
  emoji: string
) {

  emit(
    'select',
    emoji
  )

  search.value = ''

  emit(
    'update:modelValue',
    false
  )

}

function close() {

  search.value = ''

  emit(
    'update:modelValue',
    false
  )

}
</script>