<template>
  <section :id="sectionKey" class="py-4">
    <div
      class="py-6 px-4 rounded-lg"
      :class="wrapperClass"
      :style="{
        backgroundColor: localContent.backgroundColor
      }"
    >
      <!-- TITLE -->
      <h2
        v-if="localContent.title"
        class="text-3xl font-bold mb-2"
        :style="{ color: localContent.titleColor }"
      >
        {{ localContent.title }}
      </h2>

      <!-- DESCRIPTION -->
      <p
        v-if="localContent.description"
        class="mb-4"
        :style="{ color: localContent.descriptionColor }"
      >
        {{ localContent.description }}
      </p>

      <!-- BUY BUTTON -->
      <v-btn
        v-if="currentProduct"
        :color="localContent.color"
        :prepend-icon="localContent.icon || undefined"
        size="large"
        :disabled="!canPurchase"
        @click="handlePurchase"
      >
        {{ localContent.text }}
      </v-btn>

      <!-- ADMIN STATUS -->
      <v-alert
        v-if="isAdmin && !loading && !currentProduct"
        type="warning"
        variant="tonal"
        class="mt-4"
      >
        Nem található termék ehhez a marketingoldalhoz:
        {{ route.path }}
      </v-alert>

      <v-alert
        v-if="isAdmin && currentProduct && !canPurchase"
        type="warning"
        variant="tonal"
        class="mt-4"
      >
        A termék jelenleg inaktív.
      </v-alert>
    </div>

    <!-- ADMIN EDITOR -->
    <div
      v-if="isAdmin && editMode"
      class="mt-4 pa-4 border rounded-lg"
    >
      <v-text-field
        v-model="localContent.title"
        label="Cím"
      />

      <v-textarea
        v-model="localContent.description"
        label="Leírás"
        rows="3"
      />

      <v-text-field
        v-model="localContent.text"
        label="Gombfelirat"
      />

      <v-select
        v-model="localContent.icon"
        :items="iconOptions"
        label="Ikon"
        clearable
      />

      <v-select
        v-model="localContent.alignment"
        :items="['left', 'center', 'right']"
        label="Igazítás"
      />

      <div class="mb-4">
        <label>Gomb színe</label>
        <input
          v-model="localContent.color"
          type="color"
          class="d-block"
        />
      </div>

      <div class="mb-4">
        <label>Háttérszín</label>
        <input
          v-model="localContent.backgroundColor"
          type="color"
          class="d-block"
        />
      </div>

      <div class="mb-4">
        <label>Cím színe</label>
        <input
          v-model="localContent.titleColor"
          type="color"
          class="d-block"
        />
      </div>

      <div class="mb-4">
        <label>Leírás színe</label>
        <input
          v-model="localContent.descriptionColor"
          type="color"
          class="d-block"
        />
      </div>

      <div class="d-flex ga-3">
        <v-btn
          color="success"
          :loading="saving"
          @click="saveContent"
        >
          Mentés
        </v-btn>

        <v-btn
          variant="outlined"
          @click="cancelEdit"
        >
          Mégse
        </v-btn>
      </div>
    </div>

    <div v-if="isAdmin && !editMode" class="mt-3">
      <v-btn size="small" @click="editMode = true">
        CTA szerkesztése
      </v-btn>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuth } from '~/composables/useAuth'
import { useProducts } from '~/composables/useProducts'

interface Product {
  _id: string
  title: string
  price: number
  cover?: string
  language: string
  landingPageSlug?: string
  salesStatus?: string
}

interface CTAContent {
  title: string
  description: string
  text: string
  icon: string
  alignment: string
  color: string
  backgroundColor: string
  titleColor: string
  descriptionColor: string
}

const props = defineProps<{
  content: Record<string, any>
  sectionKey: string
}>()

const route = useRoute()
const { locale } = useI18n()
const { user } = useAuth()
const { getProducts, addToCart } = useProducts()

const isAdmin = computed(() => user.value?.role === 'admin')
const editMode = ref(false)
const saving = ref(false)

const iconOptions = [
  'mdi-cart-plus',
  'mdi-cart',
  'mdi-shopping',
  'mdi-check',
  'mdi-arrow-right',
  'mdi-heart',
  'mdi-star'
]

function normalizeContent(value: Record<string, any> = {}): CTAContent {
  return {
    title: value.title ?? '',
    description: value.description ?? '',
    text: value.text ?? 'Megvásárolom',
    icon: value.icon ?? 'mdi-cart-plus',
    alignment: value.alignment ?? 'center',
    color: value.color ?? '#b77d91',
    backgroundColor: value.backgroundColor ?? '',
    titleColor: value.titleColor ?? '#222222',
    descriptionColor: value.descriptionColor ?? '#555555'
  }
}

const localContent = ref<CTAContent>(
  normalizeContent(props.content)
)

watch(
  () => props.content,
  value => {
    if (!editMode.value) {
      localContent.value = normalizeContent(value)
    }
  },
  { immediate: true }
)

const wrapperClass = computed(() => {
  switch (localContent.value.alignment) {
    case 'left':
      return 'text-left'
    case 'right':
      return 'text-right'
    default:
      return 'text-center'
  }
})

// Load products using the existing composable.
const {
  data: products,
  pending: loading
} = await useAsyncData<Product[]>(
  'product-cta-products',
  async () => {
    const result = await getProducts()
    return Array.isArray(result) ? result as Product[] : []
  },
  { default: () => [] }
)

// Match the current marketing page to its product.
const currentProduct = computed(() => {
  const currentPath =
    route.path.replace(/\/+$/, '') || '/'

  return products.value.find(product => {
    const productPath =
      (product.landingPageSlug || '')
        .replace(/\/+$/, '') || '/'

    return (
      productPath === currentPath &&
      product.language === locale.value
    )
  }) ?? null
})

const canPurchase = computed(() => {
  return (
    !!currentProduct.value &&
    currentProduct.value.salesStatus !== 'inactive'
  )
})

function handlePurchase() {
  if (!canPurchase.value || !currentProduct.value) return

  // Existing business logic:
  // add product and open cart drawer.
  addToCart(currentProduct.value)
}

async function saveContent() {
  if (saving.value) return

  try {
    saving.value = true

    await $fetch(
      `/api/content/${props.sectionKey}/${locale.value}`,
      {
        method: 'PUT',
        body: {
          ...props.content,
          ...localContent.value
        }
      }
    )

    editMode.value = false
  } catch (err) {
    console.error('Saving Product CTA failed:', err)
    alert('Hiba a CTA mentése során')
  } finally {
    saving.value = false
  }
}

function cancelEdit() {
  localContent.value = normalizeContent(props.content)
  editMode.value = false
}
</script>