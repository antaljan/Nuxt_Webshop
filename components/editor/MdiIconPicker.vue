<template>

  <v-dialog
    v-model="model"
    max-width="700"
  >

    <v-card>

      <v-card-title>
         Ikon kiválasztása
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
            v-for="item in filteredIcons"
            :key="item.icon"
            variant="text"
            size="large"
            @click="
              selectIcon(item.icon)
            "
          >
            <v-icon size="28">
              {{ item.icon }}
            </v-icon>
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
import {editorIcons} from '@/composables/editor/useIconsLibrary'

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

// Filtered icons
const filteredIcons =
  computed(() => {

    if (!search.value) {
      return editorIcons
    }

    const q =
      search.value.toLowerCase()

    return editorIcons.filter(
      item =>
        item.icon
          .toLowerCase()
          .includes(q)

        ||

        item.keywords.some(
          keyword =>
            keyword
              .toLowerCase()
              .includes(q)
        )

    )

})

// Select icon
function selectIcon(
  icon: string
) {

  search.value = ''

  emit(
    'select',
    icon
  )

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