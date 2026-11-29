<template>

  <div>

    <label
      class="font-weight-medium"
    >
      Új kép feltöltése
    </label>

    <v-file-input
      label="Új kép feltöltése"
      placeholder="Válassz képfájlt"
      prepend-icon="mdi-cloud-upload"
      accept="image/*"
    />

    <v-progress-linear
      v-if="uploading"
      indeterminate
      class="mt-2"
    />

  </div>

</template>

<script setup lang="ts">

import { ref } from 'vue'

const config =
  useRuntimeConfig()

const uploading =
  ref(false)

const emit =
  defineEmits([
    'uploaded',
    'update:modelValue'
  ])

async function onImageSelected(
  event: Event
) {

  const target = event.target as HTMLInputElement

  const file = target.files?.[0]

  if (!file) {return}

  const formData =
    new FormData()

  formData.append(
    'image',
    file
  )

  try {

    uploading.value =
      true

    const response =
      await $fetch(
        `${config.public.backendBase}/upload`,
        {
          method: 'POST',
          body: formData,
          credentials: 'include'
        }
      )

    const imageUrl = `${response.path}?t=${Date.now()}`

    emit(
      'update:modelValue',
      imageUrl
    )

    emit(
      'uploaded',
      imageUrl
    )

  } catch (err) {

    console.error(
      'Image upload failed:',
      err
    )

  } finally {

    uploading.value =
      false

  }

}

</script>