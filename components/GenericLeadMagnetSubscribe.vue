<script setup lang="ts">

import { ref, computed, watch, defineAsyncComponent } from 'vue'
import DOMPurify from 'dompurify'
import { useI18n } from 'vue-i18n'
import { useAuth } from '@/composables/useAuth'
import { useBrand } from '@/composables/useBrand'
const RichTextEditor = defineAsyncComponent(() =>
  import('@/components/editor/RichTextEditor.vue')
)

// States
const { locale } = useI18n()
const { user } = useAuth()
const {
  settings: brandSettings
} = useBrand()
const isAdmin = computed(
  () => user.value?.role === 'admin'
)
const props = defineProps<{
  content: any
  sectionKey: string
}>()
/* -------------------------------------------------------------
   EDIT MODES
------------------------------------------------------------- */
const editContentMode = ref(false)
const editCampaignMode = ref(false)
const editDesignMode = ref(false)

/* -------------------------------------------------------------
   FORM
------------------------------------------------------------- */
const firstname = ref('')
const name = ref('')
const email = ref('')
const gdpr = ref(false)
const valid = ref(false)
const loading = ref(false)
const form = ref()

/* -------------------------------------------------------------
   LOCAL CONTENT
------------------------------------------------------------- */
const localContent = ref({
  html: '',
  consentHtml: '',
  ctaText: '',
  campaignSlug: '',
  successSlug: '',
  backgroundColor: '#f7f5f8',
  wave: null,
  waveColor: '#ffffff'
})

watch(
  () => props.content,
  value => {
    if (!value) return

    localContent.value = {
      html: value.html || '',
      consentHtml: value.consentHtml || '',
      ctaText: value.ctaText || '',
      campaignSlug: value.campaignSlug || '',
      successSlug: value.successSlug || '',
      backgroundColor: value.backgroundColor || '#f7f5f8',
      wave: value.wave || null,
      waveColor: value.waveColor || '#ffffff'
    }
  },
  { immediate: true }
)

/* -------------------------------------------------------------
   BRAND
------------------------------------------------------------- */
const brandTextAndFont =
  computed(() => {
    const current =
      brandSettings.value || {}
    return {
      textColor:
        current.textColor ||
        '#2d3142',
      fontFamily:
        current.fontFamily ||
        'Inter',
      titleFontFamily:
        current.titleFontFamily ||
        'Playfair Display',
      primaryColor:
        current.primaryColor ||
        '#b87d8e',
      accentColor:
        current.accentColor ||
        '#1d3557'
    }
})

/* -------------------------------------------------------------
   WAVE SHAPES
------------------------------------------------------------- */
const waveSvgs = {
  'organic-1': `<svg viewBox="0 0 1440 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style="display:block;width:100%;height:100px;">
    <path d="M0,80 C240,160 480,0 720,80 C960,160 1200,40 1440,100 L1440,200 L0,200 Z" fill="currentColor"/>
  </svg>`,
  'organic-2': `<svg viewBox="0 0 1440 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style="display:block;width:100%;height:100px;">
    <path d="M0,120 C300,20 600,200 900,100 C1150,20 1300,80 1440,40 L1440,200 L0,200 Z" fill="currentColor"/>
  </svg>`,
  'organic-3': `<svg viewBox="0 0 1440 220" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style="display:block;width:100%;height:110px;">
    <path d="M0,140 C200,200 400,60 700,120 C1000,180 1200,40 1440,100 L1440,220 L0,220 Z" fill="currentColor" opacity="0.7"/>
    <path d="M0,160 C250,100 500,200 800,140 C1100,80 1300,160 1440,120 L1440,220 L0,220 Z" fill="currentColor"/>
  </svg>`,
  'organic-4': `<svg viewBox="0 0 1440 180" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style="display:block;width:100%;height:90px;">
    <path d="M0,100 C300,180 600,20 900,80 C1150,130 1300,60 1440,90 L1440,180 L0,180 Z" fill="currentColor"/>
  </svg>`
}

const wavePalette = ref([
  'organic-1',
  'organic-2',
  'organic-3',
  'organic-4'
])

const coloredWaveSvg = computed(() => {
  if (!localContent.value.wave) {
    return ''
  }
  const wave = waveSvgs[ localContent.value.wave as keyof typeof waveSvgs ]
  if (!wave) {
    return ''
  }
  return wave.replace( /currentColor/g,localContent.value.waveColor || '#ffffff')
})

const brandPaletteColors =
  computed(() => {
    const bg = brandSettings.value ?.backgroundColor || '#f7f5f8'
    const accent = brandSettings.value ?.accentColor || '#1d3557'
    return [
      bg,
      accent,
      '#ffffff'
    ]
})

/* -------------------------------------------------------------
   PUBLIC HTML
------------------------------------------------------------- */
const sanitizedHtml =
  computed(() => {
    if (process.server) {
      return localContent.value.html
    }
    return DOMPurify.sanitize(
      localContent.value.html,
      {
        ALLOWED_ATTR: [
          'style',
          'class',
          'href',
          'target',
          'rel'
        ]
      }
    )
})

const sanitizedConsentHtml =
  computed(() => {
    if (process.server) {
      return localContent.value
        .consentHtml
    }
    return DOMPurify.sanitize(
      localContent.value
        .consentHtml,
      {
        ALLOWED_ATTR: [
          'style',
          'class',
          'href',
          'target',
          'rel'
        ]
      }
    )
})

/* -------------------------------------------------------------
   SAVE HELPERS
------------------------------------------------------------- */
async function saveContent() {
  try {
    await $fetch(
      `/api/content/${props.sectionKey}/${locale.value}`,
      {
        method: 'PUT',
        body: {
          ...props.content,
          html: localContent.value.html,
          consentHtml: localContent.value.consentHtml,
          ctaText: localContent.value.ctaText
        }
      }
    )

    editContentMode.value = false
  } catch (err) {
    console.error('Saving content failed:', err)
    alert('Hiba a tartalom mentésekor.')
  }
}

async function saveCampaign() {
  try {
    await $fetch(
      `/api/content/${props.sectionKey}/${locale.value}`,
      {
        method: 'PUT',
        body: {
          ...props.content,
          campaignSlug: localContent.value.campaignSlug,
          successSlug: localContent.value.successSlug
        }
      }
    )

    editCampaignMode.value = false
  } catch (err) {
    console.error('Saving campaign failed:', err)
    alert('Hiba a kampánybeállítások mentésekor.')
  }
}

/* -------------------------------------------------------------
   SUBMIT
------------------------------------------------------------- */
async function handleSubscribe() {
  const {
    valid: isFormValid
  } =
    await form.value.validate()
  if (!isFormValid) {
    return
  }
  const campaignSlug =
    localContent.value
      .campaignSlug
  if (!campaignSlug) {
    alert(
      'Kampány nincs konfigurálva.'
    )
    return
  }
  try {
    await $fetch(
      '/api/newsletter/subscribe',
     {
        method: 'POST',
        body: {
          firstname: firstname.value,
          name: name.value,
          email: email.value,
          language: locale.value,
          campaignSlug
        }
      }
    )
    if (localContent.value.successSlug) {navigateTo(`/${localContent.value.successSlug}`)}
  } catch (error: any) {
    if ( error?.statusCode === 409 || error?.data?.alreadySubscribed) {
      alert('Erre az ingyenes anyagra már korábban feliratkoztál. Kérjük ellenőrizd az emailjeidet.')
      console.error(error)
      return
    }
    alert('Hiba történt a feliratkozás során.')
    console.error(error)
  }
}
async function saveDesign() {
  try {
    await $fetch(
      `/api/content/${props.sectionKey}/${locale.value}`,
      {
        method: 'PUT',
        body: {
          ...props.content,
          backgroundColor:
            localContent.value
              .backgroundColor,
          wave:
            localContent.value
              .wave,
          waveColor:
            localContent.value
              .waveColor
        }
      }
    )
    editDesignMode.value =
      false
  } catch (err) {
    console.error(
      'Saving design failed:',
      err
    )
    alert(
      'Hiba a design mentésekor'
    )
  }
}

</script>
<template>

  <section
    :id="sectionKey"
    class="relative overflow-hidden pt-12 pb-24"
    :style="{
      backgroundColor:
        localContent.backgroundColor
    }"
  >

    <div class="container mx-auto max-w-3xl">

      <v-card
        class="pa-8 rounded-xl shadow-lg"
      >

        <!-- PUBLIC VIEW -->

        <div
          v-if="
            !isAdmin ||
            (
              !editContentMode &&
              !editCampaignMode &&
              !editDesignMode
            )
          "
        >

          <div
            class="prose max-w-none mb-6"
            :style="{
              color:
                brandTextAndFont.textColor,

              fontFamily:
                brandTextAndFont.fontFamily
            }"
            v-html="sanitizedHtml"
          />

          <v-form
            ref="form"
            v-model="valid"
            @submit.prevent="handleSubscribe"
          >

            <v-text-field
              v-model="firstname"
              :label="
                $t('newsletter.firstname')
              "
              variant="outlined"
              class="mb-3"
            />

            <v-text-field
              v-model="email"
              :label="
                $t('newsletter.email')
              "
              :rules="[
                v =>
                  /.+@.+\..+/.test(v)
                  || ''
              ]"
              variant="outlined"
              class="mb-3"
            />

            <v-checkbox
              v-model="gdpr"
              :rules="[
                v => !!v || ''
              ]"
            >

              <template #label>

                <div
                  class="text-sm"
                  v-html="
                    sanitizedConsentHtml
                  "
                ></div>

              </template>

            </v-checkbox>

            <v-btn
              type="submit"
              block
              size="x-large"
              :loading="loading"
              :disabled="!valid"
              class="mt-4"
              :style="{
                backgroundColor:
                  brandTextAndFont.primaryColor,

                color: '#fff'
              }"
            >

              {{
                localContent.ctaText
              }}

            </v-btn>

          </v-form>

        </div>

        <!-- ADMIN BUTTONS -->

        <div
          v-if="
            isAdmin &&
            !editContentMode &&
            !editCampaignMode &&
            !editDesignMode
          "
          class="mt-6 flex flex-wrap gap-3"
        >

          <v-btn
            class="admin-primary"
            @click="
              editContentMode = true
            "
          >
            Tartalom szerkesztése
          </v-btn>

          <v-btn
            class="admin-secondary"
            @click="
              editCampaignMode = true
            "
          >
            Kampány beállítások
          </v-btn>

          <v-btn
            class="admin-secondary"
            @click="
              editDesignMode = true
            "
          >
            Design
          </v-btn>

        </div>

<!-- CONTENT EDITOR -->
<div
  v-if="isAdmin && editContentMode"
  class="space-y-4"
>
  <h3 class="text-lg font-bold">
    Tartalom szerkesztése
  </h3>

  <RichTextEditor
    v-model="localContent.html"
    min-height="250px"
  />

  <h4 class="font-medium">
    Checkbox szöveg
  </h4>

  <RichTextEditor
    v-model="localContent.consentHtml"
    min-height="200px"
  />

  <v-text-field
    v-model="localContent.ctaText"
    label="CTA szöveg"
    variant="outlined"
  />

  <div class="flex gap-3">
    <v-btn
      color="success"
      @click="saveContent"
    >
      Mentés
    </v-btn>

    <v-btn
      variant="outlined"
      @click="editContentMode = false"
    >
      Mégse
    </v-btn>
  </div>
</div>

        <!-- CAMPAIGN EDITOR -->

        <div
          v-if="
            isAdmin &&
            editCampaignMode
          "
          class="space-y-4"
        >

          <h3 class="text-lg font-bold">
            Kampány beállítások
          </h3>

          <v-text-field
            v-model="
              localContent.campaignSlug
            "
            label="Campaign Slug"
            variant="outlined"
          />

          <v-text-field
            v-model="
              localContent.successSlug
            "
            label="Success Page Slug"
            variant="outlined"
          />

          <div class="flex gap-3">

            <v-btn
              color="success"
              @click="saveCampaign"
            >
              Mentés
            </v-btn>

            <v-btn
              variant="outlined"
              @click="
                editCampaignMode = false
              "
            >
              Mégse
            </v-btn>

          </div>

        </div>

        <!-- DESIGN EDITOR -->
         <div
  v-if="
    isAdmin &&
    editDesignMode
  "
  class="mt-6 p-5 rounded-xl border bg-white shadow-inner space-y-5"
>

  <h3
    class="font-bold text-lg"
  >
    Szakasz stílusbeállításai
  </h3>

  <div>

    <p
      class="text-sm font-semibold mb-2"
    >
      Háttérszín
    </p>

    <div
      class="flex flex-wrap gap-3"
    >

      <button
        v-for="color in brandPaletteColors"
        :key="color"
        class="w-10 h-10 rounded-full border-2"

        :style="{
          backgroundColor: color,

          borderColor:
            localContent.backgroundColor === color
              ? '#000'
              : '#ccc'
        }"

        @click="
          localContent.backgroundColor =
            color
        "
      />

    </div>

  </div>

  <div
    class="flex items-center gap-3"
  >

    <span>
      Egyedi háttér:
    </span>

    <input
      type="color"
      v-model="
        localContent.backgroundColor
      "
    />

  </div>

  <hr>

  <div>

    <p
      class="text-sm font-semibold mb-2"
    >
      Szakasz lezáró él
    </p>

    <div
      class="flex flex-wrap gap-3"
    >

      <button
        class="px-4 py-2 border rounded"
        @click="
          localContent.wave =
            null
        "
      >
        Egyenes él
      </button>

      <button
        v-for="wave in wavePalette"
        :key="wave"

        class="px-4 py-2 border rounded"

        @click="
          localContent.wave =
            wave
        "
      >
        {{ wave }}
      </button>

    </div>

  </div>

  <div
    v-if="localContent.wave"
  >

    <p
      class="text-sm font-semibold mb-2"
    >
      Hullám színe
    </p>

    <input
      type="color"
      v-model="
        localContent.waveColor
      "
    />

  </div>

  <div class="flex gap-3">

    <v-btn
      color="success"
      @click="saveDesign"
    >
      Mentés
    </v-btn>

    <v-btn
      variant="outlined"
      @click="
        editDesignMode = false
      "
    >
      Mégse
    </v-btn>

  </div>

</div>

      </v-card>

    </div>
    <div
  v-if="localContent.wave"

  class="absolute bottom-0 left-0 w-full pointer-events-none z-10 leading-none"

  v-html="coloredWaveSvg"
></div>

  </section>

</template>