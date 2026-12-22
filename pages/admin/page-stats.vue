
<template>
  <v-container fluid class="pa-4 pa-md-6">
    <!-- NAVIGATION -->
    <v-btn
      color="primary"
      variant="text"
      prepend-icon="mdi-arrow-left"
      to="/admin"
      class="mb-5"
    >
      Vissza az admin felületre
    </v-btn>

    <div class="d-flex align-center ga-3 mb-2">
      <v-icon color="primary" size="32">
        mdi-chart-line
      </v-icon>
      <h1 class="text-h5 font-weight-bold">
        Oldalstatisztika
      </h1>
    </div>

    <p class="text-medium-emphasis mb-6">
      Kampányok és leadmagnet oldalak látogatottsági trendjei
    </p>

    <!-- FILTERS -->
    <v-card class="pa-4 mb-5" rounded="lg">
      <v-row align="center">
        <v-col cols="12" md="5">
          <v-select
            v-model="selectedPageId"
            :items="pageOptions"
            item-title="title"
            item-value="value"
            label="Oldal kiválasztása"
            prepend-inner-icon="mdi-web"
            variant="outlined"
            density="comfortable"
            :loading="pagesPending"
            :disabled="pagesPending || !pageOptions.length"
            hide-details
          />
        </v-col>

        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="granularity"
            :items="granularityOptions"
            item-title="title"
            item-value="value"
            label="Időbontás"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>

        <v-col cols="12" sm="6" md="4">
          <v-select
            v-model="rangePreset"
            :items="rangeOptions"
            item-title="title"
            item-value="value"
            label="Vizsgált időszak"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>

        <v-col
          v-if="rangePreset === 'custom'"
          cols="12"
          sm="6"
          md="3"
        >
          <v-text-field
            v-model="customFrom"
            type="date"
            label="Dátumtól"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>

        <v-col
          v-if="rangePreset === 'custom'"
          cols="12"
          sm="6"
          md="3"
        >
          <v-text-field
            v-model="customTo"
            type="date"
            label="Dátumig"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-col>

        <v-col cols="12" class="d-flex justify-end">
          <v-btn
            color="primary"
            prepend-icon="mdi-refresh"
            :loading="loading"
            :disabled="!canLoad"
            @click="loadTrend"
          >
            Frissítés
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- ERROR -->
    <v-alert
      v-if="errorMessage"
      type="error"
      variant="tonal"
      class="mb-5"
    >
      {{ errorMessage }}
    </v-alert>

    <!-- SUMMARY -->
    <v-row class="mb-4">
      <v-col cols="12" sm="4">
        <v-card rounded="lg" class="pa-4" height="100%">
          <div class="text-caption text-medium-emphasis mb-2">
            Összes megtekintés
          </div>
          <div class="text-h4 font-weight-bold text-primary">
            {{ totalViews }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card rounded="lg" class="pa-4" height="100%">
          <div class="text-caption text-medium-emphasis mb-2">
            Napi átlag
          </div>
          <div class="text-h4 font-weight-bold">
            {{ dailyAverage }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card rounded="lg" class="pa-4" height="100%">
          <div class="text-caption text-medium-emphasis mb-2">
            Vizsgált időszak
          </div>
          <div class="text-body-1 font-weight-bold">
            {{ trend?.range?.from || '–' }}
          </div>
          <div class="text-body-2 text-medium-emphasis">
            {{ trend?.range?.to || '–' }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- TREND CHART -->
    <v-card rounded="lg" class="mb-5">
      <v-card-title class="d-flex align-center ga-2 pa-4">
        <v-icon color="primary">
          mdi-chart-line
        </v-icon>
        Látogatottsági trend
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <v-progress-linear
          v-if="loading"
          indeterminate
          color="primary"
          class="mb-4"
        />

        <div
          v-if="!loading && !trend"
          class="text-center text-medium-emphasis py-12"
        >
          Válassz egy oldalt a statisztika megtekintéséhez.
        </div>

        <div
          v-else-if="!loading && totalViews === 0"
          class="text-center text-medium-emphasis py-12"
        >
          A kiválasztott időszakban még nincs megtekintési adat.
        </div>

        <ClientOnly v-else>
          <div class="chart-container">
            <ChartsLineChart
              v-if="chartData"
              :chart-data="chartData"
            />
          </div>
        </ClientOnly>
      </v-card-text>
    </v-card>

    <!-- INFO -->
    <v-alert
      type="info"
      variant="tonal"
      density="comfortable"
    >
      A statisztika jelenleg a dinamikus oldalakat követi.
      Az admin megtekintéseket nem számolja.
      A heti és havi nézetek a napi adatokból készülnek.
    </v-alert>
  </v-container>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const { data: pagesData, pending: pagesPending } =
  await useAsyncData(
    'page-stats-pages',
    () => $fetch('/api/page/admin/all')
  )

const pages = computed(() => pagesData.value?.items || [])

const pageOptions = computed(() =>
  pages.value.map(page => ({
    title: `${page.name} (${page.slug || '/'})`,
    value: page._id
  }))
)

const selectedPageId = ref(null)

const granularity = ref('day')
const granularityOptions = [
  { title: 'Napi', value: 'day' },
  { title: 'Heti', value: 'week' },
  { title: 'Havi', value: 'month' }
]

const rangePreset = ref('30d')
const rangeOptions = [
  { title: 'Utolsó 7 nap', value: '7d' },
  { title: 'Utolsó 30 nap', value: '30d' },
  { title: 'Utolsó 90 nap', value: '90d' },
  { title: 'Utolsó 12 hónap', value: '365d' },
  { title: 'Egyéni időszak', value: 'custom' }
]

function formatDate(date) {
  return date.toISOString().slice(0, 10)
}

const customFrom = ref(formatDate(new Date()))
const customTo = ref(formatDate(new Date()))

const selectedRange = computed(() => {
  if (rangePreset.value === 'custom') {
    return {
      from: customFrom.value,
      to: customTo.value
    }
  }

  const days = Number.parseInt(rangePreset.value, 10)
  const now = new Date()
  const start = new Date(now)

  start.setUTCDate(start.getUTCDate() - days + 1)

  return {
    from: formatDate(start),
    to: formatDate(now)
  }
})

const trend = ref(null)
const loading = ref(false)
const errorMessage = ref('')

const canLoad = computed(() => {
  const { from, to } = selectedRange.value
  return !!selectedPageId.value &&
    !!from &&
    !!to &&
    from <= to
})

async function loadTrend() {
  if (!canLoad.value) return

  loading.value = true
  errorMessage.value = ''
  trend.value = null

  try {
    const result = await $fetch('/api/page-stats/trend', {
      query: {
        pageId: selectedPageId.value,
        from: selectedRange.value.from,
        to: selectedRange.value.to,
        granularity: granularity.value
      }
    })

    if (!result?.ok) {
      throw new Error('A trendadatok lekérése sikertelen.')
    }

    trend.value = result
  } catch (err) {
    console.error('[PAGE STATS]', err)
    errorMessage.value =
      'Nem sikerült betölteni az oldalstatisztikát.'
  } finally {
    loading.value = false
  }
}

watch(
  pageOptions,
  options => {
    if (
      options.length &&
      !options.some(item => item.value === selectedPageId.value)
    ) {
      selectedPageId.value = options[0].value
    }
  },
  { immediate: true }
)

// Reload after filter changes
watch(
  [selectedPageId, granularity, rangePreset, customFrom, customTo],
  () => {
    if (canLoad.value) {
      loadTrend()
    }
  }
)

watch(
  selectedPageId,
  value => {
    if (value) loadTrend()
  },
  { immediate: true }
)

const totalViews = computed(() => trend.value?.total ?? 0)

const daysInRange = computed(() => {
  if (!trend.value?.range) return 0

  const from = new Date(trend.value.range.from + 'T00:00:00Z')
  const to = new Date(trend.value.range.to + 'T00:00:00Z')

  return Math.max(
    1,
    Math.round((to - from) / 86400000) + 1
  )
})

const dailyAverage = computed(() => {
  if (!daysInRange.value) return '0'

  return (totalViews.value / daysInRange.value).toFixed(1)
})

const chartData = computed(() => {
  if (!trend.value?.series) return null

  return {
    labels: trend.value.series.map(item => item.period),
    datasets: [
      {
        label: 'Megtekintések',
        data: trend.value.series.map(item => item.count),
        borderColor: '#1976D2',
        backgroundColor: 'rgba(25,118,210,0.12)',
        tension: 0.3,
        fill: false,
        pointRadius: 3
      }
    ]
  }
})
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 360px;
  position: relative;
}
</style>