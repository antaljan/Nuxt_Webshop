<template>
  <section class="p-10 max-w-4xl mx-auto">

    <h1 class="text-3xl font-bold mb-8">
      {{ isEdit ? t('admin.products.edit') : t('admin.products.new') }}
    </h1>

    <v-form ref="form" v-model="valid" lazy-validation>

      <!-- TITLE -->
      <v-text-field
        v-model="product.title"
        :label="t('products.title')"
        :rules="[v => !!v || t('common.required')]"
        class="mb-4"
      />

      <!-- SHORT DESCRIPTION -->
      <v-text-field
        v-model="product.shortDescription"
        :label="t('products.description')"
        :rules="[v => !!v || t('common.required')]"
        class="mb-4"
      />

      <!-- PRICE -->
      <v-text-field
        v-model="product.price"
        :label="t('admin.products.price')"
        type="number"
        :rules="[v => !!v || t('common.required')]"
        class="mb-4"
      />

      <v-text-field
        v-model="product.landingPageSlug"
        label="Landing Page Slug"
      />

      <!-- COVER IMAGE UPLOAD -->
      <div class="mb-6">
        <label class="font-semibold block mb-2">
          {{ t('admin.products.cover') }}
        </label>
        <ImageLibraryPicker
          v-model="product.cover"
        />
        <div
          v-if="product.cover"
          class="mt-4"
        >
          <v-img
            :src="product.cover"
            height="200"
            class="rounded-xl"
          />
        </div>
      </div>

      <!-- LANGUAGE SELECTOR -->
      <div class="mb-6">
        <label class="font-semibold block mb-2">
          {{ t('admin.products.language') }}
        </label>
        <v-select
          v-model="product.language"
          :items="[
            { title: 'Magyar', value: 'hu' },
            { title: 'Deutsch', value: 'de' },
            { title: 'English', value: 'en' }
          ]"
          variant="outlined"
          density="comfortable"
        />
      </div>

      <!--  product type selector -->
      <div class="mb-6">
        <label class="font-semibold block mb-2">Termék típusa</label>
        <v-select
          v-model="product.type"
          :items="[
            { title: 'Digitális (PDF/Video)', value: 'digital' },
            { title: 'Coaching (Időpont foglalós)', value: 'coaching' }
          ]"
          label="Válassz típust"
          variant="outlined"
        />
      </div>

      <!-- SALES STATUS -->
      <div class="mb-6">
        <v-switch
          v-model="product.salesStatus"
          true-value="active"
          false-value="inactive"
          color="success"
          hide-details
          label="Termék értékesítése aktív"
        />
        <v-alert
          v-if="product.salesStatus === 'inactive'"
          type="warning"
          variant="tonal"
          density="compact"
          class="mt-2"
        >
          A termék nem jelenik meg a publikus kínálatban,
          és új vásárlás nem indítható.
          A korábbi vásárlók továbbra is hozzáférnek.
        </v-alert>
      </div>

      <!-- FULL DESCRIPTION -->
      <label class="font-semibold block mb-2">
        {{ t('admin.products.fullDescription') }}
      </label>
      <RichTextEditor
        v-model="product.description"
      />
      <v-divider class="my-6" />
      
      <!-- LESSONS BUILDER -->
      <ProductLessonBuilder
        v-if="product.type === 'digital'"
        v-model="product.lessons"
      />

      <!-- ACTIONS -->
      <div class="flex gap-4 mt-8">
        <v-btn
          color="blue"
          @click="saveProduct"
          :disabled="!valid"
        >
          {{ isEdit ? t('admin.products.update') : t('admin.products.save') }}
        </v-btn>

        <NuxtLink
          to="/admin/products"
          class="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
        >
          {{ t('common.cancel') }}
        </NuxtLink>
      </div>

    </v-form>

  </section>
</template>

<script setup>
import { useRoute, useRouter } from '#imports'
import { useI18n } from 'vue-i18n'
import { useAuth } from '~/composables/useAuth'
import ProductLessonBuilder from '~/components/admin/ProductLessonBuilder.vue'
import { useProducts } from '~/composables/useProducts'
import { toRaw } from 'vue'
import ImageLibraryPicker from '~/components/admin/ImageLibraryPicker.vue'
import RichTextEditor from '~/components/editor/RichTextEditor.vue'

/* ---------------------------
    I18N
--------------------------- */
const { t } = useI18n()

/* ---------------------------
    constants
--------------------------- */
const {
  getProduct,
  createProduct,
  updateProduct
} = useProducts()

/* ---------------------------
   AUTH GUARD
--------------------------- */
const { loggedIn, isAdmin } = useAuth()
// SSR guard
if (!loggedIn.value || !isAdmin.value) {
  navigateTo('/login', { replace: true })
}
// Client guard
watchEffect(() => {
  if (!loggedIn.value || !isAdmin.value) {
    navigateTo('/login', { replace: true })
  }
})

/* ---------------------------
    ROUTE + ROUTER
--------------------------- */
const route = useRoute()
const router = useRouter()

/* ---------------------------
    EDIT MODE?
--------------------------- */
const isEdit = computed(() => !!route.query.edit)
const productId = computed(() => route.query.edit)

/* ---------------------------
    FORM STATE
--------------------------- */
const valid = ref(false)

const product = reactive({
  title: '',
  shortDescription: '',
  description: '',
  landingPageSlug: '',
  cover: '',
  price: '',
  lessons: [],
  type: 'digital',
  language: 'hu',
  salesStatus: 'active'
})

/* ---------------------------
    LOAD EXISTING PRODUCT
--------------------------- */
if (isEdit.value) {
  const { data } = await useAsyncData(
    `admin-edit-product-${productId.value}`,
    () => getProduct(productId.value)
  )
  if (data.value) {
    Object.assign(product, data.value)
    product.salesStatus =
      data.value.salesStatus === 'inactive'
        ? 'inactive'
        : 'active'
  }
}

/* ---------------------------
    SAVE PRODUCT
--------------------------- */
async function saveProduct() {
  if (!valid.value) return

  // Klónozzuk a terméket
  const payload = JSON.parse(JSON.stringify(product))
  delete payload._id
  delete payload.createdAt
  delete payload.updatedAt

   try {
    if (isEdit.value) {
      await  updateProduct(productId.value, payload)
    } else {
      await  createProduct(payload)
    }
    router.push('/admin/products')
  } catch (err) {
    console.error('Mentési hiba:', err)
  }
}

</script>