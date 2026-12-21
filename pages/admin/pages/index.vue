<template>
  <section class="p-6 space-y-6">
    <!-- BACK BUTTON -->
    <v-btn
      color="primary"
      variant="text"
      prepend-icon="mdi-arrow-left"
      to="/admin"
    >
      Vissza az admin felületre
    </v-btn>

    <!-- HEADER -->
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold">
        Oldalak kezelése
      </h1>

      <v-btn
        color="success"
        prepend-icon="mdi-file-plus"
        @click="createDialog = true"
      >
        Új oldal
      </v-btn>
    </div>

    <!-- SEARCH -->
    <v-card class="pa-4">
      <v-text-field
        v-model="search"
        label="Keresés név vagy slug alapján"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        clearable
        hide-details
      />
    </v-card>

    <!-- TABLE -->
    <v-card>
      <v-data-table
        :headers="headers"
        :items="filteredPages"
        :loading="pending"
        :items-per-page="10"
      >
        <template #item.name="{ item }">
          <div class="font-medium">
            {{ item.name }}
          </div>
        </template>

        <template #item.pageType="{ item }">
          <v-chip
            :color="getPageTypeColor(item.pageType)"
            size="small"
          >
            {{ item.pageType }}
          </v-chip>
        </template>

        <!-- ACTIONS -->
        <template #item.actions="{ item }">
          <div class="d-flex align-center">
            <v-btn
              icon="mdi-open-in-new"
              variant="text"
              color="primary"
              title="Oldal megnyitása"
              @click="openPage(item)"
            />

            <v-btn
              icon="mdi-content-copy"
              variant="text"
              color="info"
              title="Link másolása"
              @click="copyLink(item)"
            />

            <v-btn
              icon="mdi-translate"
              variant="text"
              color="secondary"
              title="Nyelvi tartalom másolása"
              @click="openCloneDialog(item)"
            />

            <v-btn
              icon="mdi-delete"
              variant="text"
              color="error"
              title="Oldal törlése"
              @click="confirmDelete(item)"
            />
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- NEW PAGE DIALOG -->
    <v-dialog
      v-model="createDialog"
      max-width="700"
    >
      <v-card>
        <v-card-title>
          Új oldal létrehozása
        </v-card-title>

        <v-card-text class="space-y-4">
          <v-text-field
            v-model="newPage.name"
            label="Oldal neve"
            variant="outlined"
          />

          <v-text-field
            v-model="newPage.slug"
            label="Slug"
            variant="outlined"
            hint="Például: /about vagy /services"
            persistent-hint
          />

          <v-select
            v-model="newPage.pageType"
            label="Oldal típusa"
            variant="outlined"
            :items="pageTypes"
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn
            variant="text"
            @click="createDialog = false"
          >
            Mégse
          </v-btn>

          <v-btn
            color="success"
            :loading="saving"
            @click="createPage"
          >
            Létrehozás
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- LANGUAGE CLONE DIALOG -->
    <v-dialog
      v-model="cloneDialog"
      max-width="600"
      persistent
    >
      <v-card>
        <v-card-title class="d-flex align-center ga-2">
          <v-icon color="secondary">
            mdi-translate
          </v-icon>
          Nyelvi tartalom másolása
        </v-card-title>

        <v-card-text>
          <div class="mb-5">
            <div class="font-weight-bold">
              {{ selectedPage?.name }}
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ selectedPage?.slug || '/' }}
            </div>
          </div>

          <v-select
            v-model="sourceLang"
            :items="languages"
            item-title="title"
            item-value="value"
            label="Forrásnyelv"
            variant="outlined"
            :disabled="cloning"
          />

          <v-select
            v-model="targetLang"
            :items="targetLanguages"
            item-title="title"
            item-value="value"
            label="Célnyelv"
            variant="outlined"
            :disabled="cloning"
          />

          <v-alert
            type="warning"
            variant="tonal"
            density="comfortable"
            class="mb-4"
          >
            A másolás a kiválasztott oldal összes
            rendelkezésre álló forrásnyelvi
            szekciójának tartalmát és stílusát
            átmásolja a célnyelvre.

            A meglévő célnyelvi mezők felülíródnak.
            A SEO és a közös oldalstruktúra
            változatlan marad.
          </v-alert>

          <v-checkbox
            v-model="cloneConfirmed"
            label="Megértem, hogy a célnyelvi tartalmak felülíródnak."
            color="secondary"
            :disabled="cloning"
            hide-details
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn
            variant="text"
            :disabled="cloning"
            @click="closeCloneDialog"
          >
            Mégse
          </v-btn>

          <v-btn
            color="secondary"
            prepend-icon="mdi-content-copy"
            :loading="cloning"
            :disabled="!canClone"
            @click="cloneLanguage"
          >
            Tartalom másolása
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- FEEDBACK -->
    <v-snackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="6000"
    >
      {{ snackbarText }}

      <template #actions>
        <v-btn
          variant="text"
          @click="snackbar = false"
        >
          Bezárás
        </v-btn>
      </template>
    </v-snackbar>
  </section>
</template>

<script setup>
const router = useRouter()

const search = ref('')
const createDialog = ref(false)
const saving = ref(false)

const pageTypes = [
  'homepage',
  'page',
  'service',
  'landing',
  'leadmagnet'
]

const newPage = ref({
  name: '',
  slug: '',
  pageType: 'page'
})

const headers = [
  { title: 'Név', key: 'name' },
  { title: 'Slug', key: 'slug' },
  { title: 'Típus', key: 'pageType' },
  {
    title: 'Műveletek',
    key: 'actions',
    sortable: false
  }
]

const { data, pending, refresh } = await useAsyncData(
  'admin-pages',
  () => $fetch('/api/page/admin/all')
)

const pages = computed(
  () => data.value?.items || []
)

const filteredPages = computed(() => {
  if (!search.value) return pages.value

  const term = search.value.toLowerCase()

  return pages.value.filter(page =>
    page.name?.toLowerCase().includes(term) ||
    page.slug?.toLowerCase().includes(term)
  )
})

// CREATE PAGE
async function createPage() {
  try {
    saving.value = true

    await $fetch('/api/page/create', {
      method: 'POST',
      body: {
        name: newPage.value.name,
        slug: normalizeSlug(newPage.value.slug),
        pageType: newPage.value.pageType,
        seo: {
          hu: { title: '', description: '' },
          en: { title: '', description: '' },
          de: { title: '', description: '' }
        },
        sections: []
      }
    })

    createDialog.value = false
    await refresh()

    router.push('/' + normalizeSlug(newPage.value.slug))
  } catch (err) {
    console.error(err)
    alert('Nem sikerült létrehozni az oldalt.')
  } finally {
    saving.value = false
  }
}

function openPage(page) {
  router.push('/' + page.slug)
}

async function confirmDelete(page) {
  if (!confirm(
    `Biztosan törlöd ezt az oldalt?\n\n${page.name}`
  )) return

  try {
    await $fetch(
      `/api/page/admin/${page._id}`,
      { method: 'DELETE' }
    )
    await refresh()
  } catch (err) {
    console.error(err)
    alert('A törlés sikertelen.')
  }
}

function normalizeSlug(slug) {
  return slug
    .trim()
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
}

async function copyLink(page) {
  const url = `${window.location.origin}/${page.slug}`
  await navigator.clipboard.writeText(url)
  alert('Link a vágólapra másolva.')
}

function getPageTypeColor(type) {
  switch (type) {
    case 'leadmagnet': return 'success'
    case 'homepage': return 'warning'
    case 'service': return 'info'
    default: return 'primary'
  }
}

// LANGUAGE CLONE
const languages = [
  { title: 'Magyar (HU)', value: 'hu' },
  { title: 'Angol (EN)', value: 'en' },
  { title: 'Német (DE)', value: 'de' }
]

const cloneDialog = ref(false)
const selectedPage = ref(null)
const sourceLang = ref('hu')
const targetLang = ref('de')
const cloneConfirmed = ref(false)
const cloning = ref(false)

const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const targetLanguages = computed(() =>
  languages.filter(lang => lang.value !== sourceLang.value)
)

watch(sourceLang, () => {
  if (sourceLang.value === targetLang.value) {
    targetLang.value = targetLanguages.value[0]?.value || ''
  }
  cloneConfirmed.value = false
})

watch(targetLang, () => {
  cloneConfirmed.value = false
})

const canClone = computed(() =>
  !!selectedPage.value?._id &&
  !!sourceLang.value &&
  !!targetLang.value &&
  sourceLang.value !== targetLang.value &&
  cloneConfirmed.value &&
  !cloning.value
)

function openCloneDialog(page) {
  selectedPage.value = page
  sourceLang.value = 'hu'
  targetLang.value = 'de'
  cloneConfirmed.value = false
  cloneDialog.value = true
}

function closeCloneDialog() {
  if (cloning.value) return
  cloneDialog.value = false
  selectedPage.value = null
  cloneConfirmed.value = false
}

async function cloneLanguage() {
  if (!canClone.value) return

  const pageId = selectedPage.value._id
  const pageName = selectedPage.value.name

  try {
    cloning.value = true

    const result = await $fetch(
      `/api/page/admin/${pageId}/clone-language`,
      {
        method: 'POST',
        body: {
          sourceLang: sourceLang.value,
          targetLang: targetLang.value
        }
      }
    )

    if (!result?.ok) {
      throw new Error('A klónozás sikertelen.')
    }

    const missing = result.missing || []

    snackbarColor.value = missing.length
      ? 'warning'
      : 'success'

    snackbarText.value =
      `${pageName}: ${result.cloned} szekció másolva.` +
      (missing.length
        ? ` Hiányzó forrásszekciók: ${missing.join(', ')}`
        : '')

    closeCloneDialog()

  } catch (err) {
    console.error('[LANGUAGE CLONE]', err)
    snackbarColor.value = 'error'
    snackbarText.value =
      'A nyelvi tartalom másolása sikertelen. Ellenőrizd a szervernaplót.'
  } finally {
    cloning.value = false
    snackbar.value = true
  }
}
</script>