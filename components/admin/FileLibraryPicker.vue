<template>

  <div>

    <v-btn
      color="primary"
      variant="outlined"
      @click="dialog = true"
    >
      Fájl kiválasztása
    </v-btn>

    <v-dialog
      v-model="dialog"
      max-width="1200"
    >

      <v-card>

        <v-card-title>
          Fájltár
        </v-card-title>

        <v-card-subtitle>
          Tölts fel vagy válassz ki egy fájlt.
        </v-card-subtitle>

        <v-card-text>

          <input
            type="file"
            @change="uploadFile"
          />

        </v-card-text>

        <v-divider />

        <v-card-text>

          <v-list
            v-if="files.length"
          >

            <v-list-item
              v-for="file in files"
              :key="file"
              @click="selectFile(file)"
            >

              <template #prepend>
                <v-icon>
                  mdi-file-document-outline
                </v-icon>
              </template>

              <template #append>
                <v-btn
                    icon="mdi-delete"
                    color="red"
                    variant="text"
                    @click.stop="deleteFile(file)"
                  />
                </template>

              <v-list-item-title>
                {{ file }}
              </v-list-item-title>

            </v-list-item>

          </v-list>

          <v-alert
            v-else
            type="info"
            variant="tonal"
          >
            Nincsenek feltöltött fájlok.
          </v-alert>

          <v-alert
            v-if="props.modelValue"
            type="success"
            variant="tonal"
            class="mt-4"
          >
            {{ props.modelValue }}
          </v-alert>

        </v-card-text>

        <v-card-actions>

          <v-spacer />

          <v-btn
            variant="text"
            @click="dialog = false"
          >
            Bezárás
          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

  </div>

</template>

<script setup>
// const
const dialog = ref(false)
const {
  data: filesData,
  refresh
} = await useFetch(
  '/api/files'
)
const files = computed(
  () => filesData.value?.files || []
)

// emit
const emit = defineEmits([
  'update:modelValue',
  'selected'
])

// props
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

// functions
function selectFile(file) {
  emit(
    'update:modelValue',
    file
  )
  emit(
    'selected',
    file
  )
  dialog.value = false
}

async function uploadFile(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const formData = new FormData()
  formData.append(
    'image',
    file
  )
  try {
    await $fetch(
      '/api/upload',
      {
        method: 'POST',
        body: formData
      }
    )
    event.target.value = ''
    await refresh()
  } catch (err) {
    console.error(
      'Upload failed',
      err
    )
  }
}

async function deleteFile(file) {
  if (
    !confirm(
      `Törlöd ezt a fájlt?\n\n${file}`
    )
  ) {
    return
  }
  try {
    await $fetch(`/api/files/${encodeURIComponent(file)}`,
        {method: 'DELETE'}
    )
    await refresh()
  } catch (err) {
    console.error(
      'Delete failed',
      err
    )
  }
}

</script>