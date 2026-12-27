<template>
  <section
    :id="sectionKey"
    class="relative w-full overflow-hidden flex items-center justify-center text-center min-h-[75vh]"
    :style="{ height: heroHeight }"
  >
    <!-- Background image -->
    <img
      ref="parallax"
      :src="backgroundUrl"
      alt=""
      fetchpriority="high"
      decoding="sync"
      class="absolute inset-0 w-full h-full object-cover will-change-transform parallax-bg"
      :style="{ objectPosition: localContent.backgroundPosition }"
    />

    <!-- Overlay -->
    <div
      class="absolute inset-0"
      :style="{
        backgroundColor: localContent.overlayColor,
        opacity: localContent.overlayOpacity,
      }"
    ></div>

<!-- TEXT CONTENT -->
<div
  class="relative z-10 px-4 max-w-3xl hero-content"
  :class="heroTextClass"
  :style="heroTypographyStyle"
>
  <div
    v-html="sanitizedHtml"
    class="prose prose-invert max-w-none"
  ></div>

  <div class="mt-6">
    <a
      v-if="localContent.ctaText && localContent.ctaText.trim() !== ''"
      :href="localContent.ctaLink"
      class="inline-block transition px-6 py-3 rounded-lg text-lg font-medium backdrop-blur-sm"
      :style="{
        backgroundColor: hovering ? localContent.ctaHoverBgColor : localContent.ctaBgColor,
        color: hovering ? localContent.ctaHoverTextColor : localContent.ctaTextColor
      }"
      @mouseover="hovering = true"
      @mouseleave="hovering = false"
    >
      {{ localContent.ctaText }}
    </a>
  </div>
</div>

  </section>

  <!-- ADMIN TOOLS -->
  <div v-if="isAdmin" class="p-4 mt-6 border rounded-lg bg-gray-50">
    <h3 class="font-semibold mb-4">Hero szerkesztése</h3>

    <!-- Editor toggle buttons -->
    <div class="flex gap-4 mb-4">
      <v-btn
        class="admin-primary"
        @click="showContentEditor = !showContentEditor"
      >
        {{ showContentEditor ? 'Tartalom bezárása' : 'Tartalom szerkesztése' }}
      </v-btn>

      <v-btn
        class="admin-secondary"
        @click="showDesignEditor = !showDesignEditor"
      >
        {{ showDesignEditor ? 'Design bezárása' : 'Design szerkesztése' }}
      </v-btn>
    </div>

    <!-- CONTENT EDITOR -->
    <div v-if="showContentEditor" class="mt-4 p-4 bg-white rounded-lg shadow">

      <!-- EDITOR CONTENT -->
      <RichTextEditor
        v-model="localContent.html"
        minHeight="300px"
      />

      <!-- CTA FIELDS -->
      <v-text-field v-model="localContent.ctaText" label="CTA Text" class="mt-4" />
      <v-text-field v-model="localContent.ctaLink" label="CTA Link" />

      <v-btn class="admin-primary mt-4" @click="saveContent">
        Tartalom mentése
      </v-btn>
    </div>

    <!-- DESIGN EDITOR -->
    <div v-if="showDesignEditor" class="mt-4 p-4 bg-white rounded-lg shadow">
      <!-- IMAGE SELECTION -->
      <div class="mt-4">
        <ImageLibraryPicker
          v-model="localContent.image"
        />
      </div>

      <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- OVERLAY COLOR PICKER -->
        <div class="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border">
          <input
            type="color"
            v-model="localContent.overlayColor"
            class="w-10 h-8 border rounded cursor-pointer"
          />
          <span class="text-xs text-gray-500 font-mono">
            Overlay szín: {{ overlayColorRgb  }}
          </span>
        </div>

        <!-- CTA BUTTON COLORS -->
<div class="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border">
  <input
    type="color"
    v-model="localContent.ctaBgColor"
    class="w-10 h-8 border rounded cursor-pointer"
  />
  <span class="text-xs text-gray-500 font-mono">
    CTA háttér: {{ ctaBgColorRgb }}
  </span>
</div>

<div class="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border">
  <input
    type="color"
    v-model="localContent.ctaTextColor"
    class="w-10 h-8 border rounded cursor-pointer"
  />
  <span class="text-xs text-gray-500 font-mono">
    CTA szöveg: {{ ctaTextColorRgb }}
  </span>
</div>

<div class="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border">
  <input
    type="color"
    v-model="localContent.ctaHoverBgColor"
    class="w-10 h-8 border rounded cursor-pointer"
  />
  <span class="text-xs text-gray-500 font-mono">
    Hover háttér: {{ ctaHoverBgColorRgb }}
  </span>
</div>

<div class="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border">
  <input
    type="color"
    v-model="localContent.ctaHoverTextColor"
    class="w-10 h-8 border rounded cursor-pointer"
  />
  <span class="text-xs text-gray-500 font-mono">
    Hover szöveg: {{ ctaHoverTextColorRgb }}
  </span>
</div>


        <v-slider
          v-model="localContent.overlayOpacity"
          :min="0"
          :max="1"
          :step="0.05"
          label="Overlay átlátszóság"
        />

        <v-slider
          v-model="localContent.height"
          :min="40"
          :max="100"
          label="Magasság (vh)"
        />

        <v-select
          v-model="localContent.backgroundPosition"
          :items="['top', 'center', 'bottom']"
          label="Háttér pozíció"
        />

        <v-select
          v-model="localContent.textPosition"
          :items="[
            { title: 'Bal', value: 'left' },
            { title: 'Közép', value: 'center' },
            { title: 'Jobb', value: 'right' }
          ]"
          label="Szöveg pozíció"
        />
      </div>

      <v-btn class="admin-primary mt-6" @click="saveContent">
        Design mentése
      </v-btn>
    </div>
  </div>
</template>



<script setup>
import { ref, computed, watch, onMounted, onUnmounted, defineAsyncComponent  } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useI18n } from 'vue-i18n'
import { renderHtml } from '@/composables/editor/useHtmlRenderer'

const ImageLibraryPicker = defineAsyncComponent(() =>
  import('@/components/admin/ImageLibraryPicker.vue')
)
const RichTextEditor = defineAsyncComponent(() =>
  import('@/components/editor/RichTextEditor.vue')
)

const { t, locale } = useI18n()
const config = useRuntimeConfig()
const backendBase = config.public.backendBase

const showContentEditor = ref(false)
const showDesignEditor = ref(false)

const hovering = ref(false)

/* PROPS */
const props = defineProps({
  content: { type: Object, default: () => ({}) },
  sectionKey: { type: String, required: true }
})

/* ADMIN CHECK */
const { user } = useAuth()
const isAdmin = computed(() => user.value?.role === 'admin')

/* LOCAL CONTENT WITH FALLBACKS */
const localContent = ref({
  html: '',
  image: '',
  overlayColor: 'rgba(0,0,0,0.4)',
  overlayOpacity: 0.4,
  backgroundPosition: 'center',
  height: 75,
  textPosition: 'center',
  heroFontSize: 48,
  ctaText: '',
  ctaLink: '',
  ctaBgColor: '#ffffff',
  ctaTextColor: '#000000',
  ctaHoverBgColor: '#000000',
  ctaHoverTextColor: '#ffffff',
})

/* INITIAL LOAD + FALLBACK LOGIC */
watch(
  () => props.content,
  (val) => {
    if (!val) return

    // Fallback HTML generation
    const html =
      val.html ||
      `<h1>${val.title || ''}</h1><p>${val.subtitle || ''}</p>`

    localContent.value = {
      html,
      image: val.image || '',
      overlayColor: val.overlayColor || 'rgba(0,0,0,0.4)',
      overlayOpacity: val.overlayOpacity ?? 0.4,
      backgroundPosition: val.backgroundPosition || 'center',
      height: val.height || 75,
      textPosition: val.textPosition || 'center',
      heroFontSize: val.heroFontSize || 48,
      ctaText: val.ctaText || '',
      ctaLink: val.ctaLink || '',
      ctaBgColor: val.ctaBgColor || '#ffffff',
      ctaTextColor: val.ctaTextColor || '#000000',
      ctaHoverBgColor: val.ctaHoverBgColor || '#000000',
      ctaHoverTextColor: val.ctaHoverTextColor || '#ffffff'
    }
  },
  { immediate: true }
)

/* HTML RENDER */
const sanitizedHtml = computed(
  () =>
    renderHtml(
      localContent.value.html
    )
)

/* BACKGROUND URL */
const backgroundUrl = computed(() => {
  const img = localContent.value.image
  if (!img) return '/placeholder.jpg'
  if (img.startsWith('http')) return img
  return `${backendBase}${img.startsWith('/') ? img : '/' + img}`
})

/* HERO HEIGHT */
const heroHeight = computed(() => `${localContent.value.height}vh`)

/* TEXT POSITION */
const heroTextClass = computed(() => {
  switch (localContent.value.textPosition) {
    case 'left':
      return 'text-left mr-auto'

    case 'right':
      return 'text-right ml-auto'

    default:
      return 'text-center mx-auto'
  }
})

/* HERO FONT SIZE */
const heroTypographyStyle = computed(() => ({
  '--hero-font-size': `${localContent.value.heroFontSize}px`
}))

/* color computed */
const overlayColorRgb = computed(() =>
  hexToRgb(localContent.value.overlayColor)
)

const ctaBgColorRgb = computed(() =>
  hexToRgb(localContent.value.ctaBgColor)
)

const ctaTextColorRgb = computed(() =>
  hexToRgb(localContent.value.ctaTextColor)
)

const ctaHoverBgColorRgb = computed(() =>
  hexToRgb(localContent.value.ctaHoverBgColor)
)

const ctaHoverTextColorRgb = computed(() =>
  hexToRgb(localContent.value.ctaHoverTextColor)
)

/* SAVE CONTENT */
async function saveContent() {
  try {
    await $fetch(`/api/content/${props.sectionKey}/${locale.value}`, {
      method: 'PUT',
      body: localContent.value
    })
    alert('Hero content saved!')
  } catch (err) {
    console.error('Saving hero content failed:', err)
    alert('Error saving hero content')
  }
}

/* PARALLAX */
const parallax = ref(null)

const handleScroll = () => {
  if (!parallax.value) return
  const rect = parallax.value.getBoundingClientRect()
  const offset = rect.top * -0.3
  parallax.value.style.transform = `translateY(${offset}px)`
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

/* READY CHECK */
const contentReady = computed(() => !!localContent.value.html)

/* font helper */
function hexToRgb(hex) {
  if (!hex) return ''

  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i

  hex = hex.replace(
    shorthandRegex,
    (_, r, g, b) => r + r + g + g + b + b
  )

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)

  return result
    ? `rgb(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})`
    : hex
}
</script>
<style scoped>
.parallax-bg {
  transform: scale(1.1);
  transform-origin: center;
  background-size: cover;
  will-change: transform;
}
.prose-invert h1 {
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
}
.prose-invert p {
  color: rgba(255,255,255,0.9);
  font-size: 1.25rem;
}
.hero-content :deep(h1) {
  font-size: var(--hero-font-size);
  line-height: 1.1;
}

.hero-content :deep(h2) {
  font-size: calc(var(--hero-font-size) * 0.6);
  line-height: 1.2;
}

.hero-content :deep(p) {
  font-size: calc(var(--hero-font-size) * 0.35);
}
.hero-content :deep(ul) {
  list-style-type: disc;
  padding-left: 1.5rem;
}

.hero-content :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.5rem;
}

.hero-content :deep(li) {
  margin-bottom: .25rem;
}
</style>
