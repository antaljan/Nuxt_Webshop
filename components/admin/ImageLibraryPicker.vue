<template>

  <div>

    <v-btn
      color="primary"
      variant="outlined"
      @click="dialog = true"
    >
      Kép kiválasztása
    </v-btn>

    <v-dialog
      v-model="dialog"
      max-width="1200"
    >

      <v-card>

        <v-card-title>
          Médiatár
        </v-card-title>

        <v-card-subtitle>
            Kattints egy képre a kiválasztáshoz.
        </v-card-subtitle>

        <v-card-text>

            <ImageUploader
                @uploaded="handleUploadedImage"
            />

        </v-card-text>

        <v-divider />

        <v-card-text>

          <v-row
            v-if="images?.length"
          >

            <v-col
              v-for="img in images"
              :key="img.filename"
              cols="12"
              sm="6"
              md="3"
            >

              <v-card
                class="cursor-pointer"
                variant="outlined"
                @click="
                  selectImage(img)
                "
              >

                <v-img
                  :src="imageUrl(img)"
                  height="180"
                  cover
                />

                <v-card-title
                  class="
                    text-caption
                    text-truncate
                  "
                >
                  {{ img.filename }}
                </v-card-title>

              </v-card>

            </v-col>

          </v-row>

          <v-alert
            v-else
            type="info"
            variant="tonal"
          >
            Nincsenek feltöltött képek.
          </v-alert>

        </v-card-text>

        <v-card-actions>

          <v-spacer />

          <v-btn
            variant="text"
            @click="
              dialog = false
            "
          >
            Bezárás
          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

  </div>

</template>

<script setup lang="ts">

import ImageUploader from '@/components/admin/ImageUploader.vue'

const dialog = ref(false)

const config =
  useRuntimeConfig()

const emit =
  defineEmits([
    'update:modelValue',
    'selected'
  ])

const props =
  defineProps<{
    modelValue?: string
  }>()

const {
  data: images,
  refresh
} = await useFetch(
  '/api/images'
)

function imageUrl(
  img: any
) {

  return `${config.public.backendBase}/uploads/${img.filename}`

}

function selectImage(
  img: any
) {

  const url =
    imageUrl(img)

  emit(
    'update:modelValue',
    url
  )

  emit(
    'selected',
    url
  )

  dialog.value = false

}

async function handleUploadedImage() {

  await refresh()

}


</script>