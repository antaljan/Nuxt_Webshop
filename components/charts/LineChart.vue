<template>
  <canvas ref="canvas"></canvas>
</template>

<script setup>
import {
  ref,
  watch,
  onMounted,
  onBeforeUnmount
} from 'vue'

import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  Filler
)

const props = defineProps({
  chartData: {
    type: Object,
    required: true
  },
  events: {
    type: Array,
    default: () => []
  },
  granularity: {
    type: String,
    default: 'day'
  }
})

const canvas = ref(null)
let chart = null

function getPeriodKey(dateString) {
  if (!dateString) return ''

  if (props.granularity === 'month') {
    return dateString.slice(0, 7)
  }

  if (props.granularity === 'week') {
    const date = new Date(`${dateString}T00:00:00Z`)
    const weekday = (date.getUTCDay() + 6) % 7
    date.setUTCDate(date.getUTCDate() - weekday)
    return date.toISOString().slice(0, 10)
  }

  return dateString
}

// Custom Chart.js plugin for marketing event markers
const eventMarkerPlugin = {
  id: 'pageEventMarkers',

  afterDatasetsDraw(chartInstance) {
    if (!props.events?.length) return

    const { ctx, chartArea, scales } = chartInstance
    const xScale = scales.x

    if (!xScale || !chartArea) return

    const labels = chartInstance.data.labels || []

    const groupedEvents = {}

    for (const event of props.events) {
      const key = getPeriodKey(event.date)

      if (!groupedEvents[key]) {
        groupedEvents[key] = []
      }

      groupedEvents[key].push(event)
    }

    ctx.save()

    for (const [period, items] of Object.entries(groupedEvents)) {
      const index = labels.indexOf(period)

      if (index === -1) continue

      const x = xScale.getPixelForValue(index)

      // Vertical event marker
      ctx.beginPath()
      ctx.moveTo(x, chartArea.top)
      ctx.lineTo(x, chartArea.bottom)
      ctx.lineWidth = 1.5
      ctx.strokeStyle = '#D97706'
      ctx.setLineDash([5, 5])
      ctx.stroke()
      ctx.setLineDash([])

      // Event count badge
      ctx.beginPath()
      ctx.arc(x, chartArea.top + 12, 9, 0, Math.PI * 2)
      ctx.fillStyle = '#D97706'
      ctx.fill()

      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 10px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(
        String(items.length),
        x,
        chartArea.top + 12
      )
    }

    ctx.restore()
  }
}

function renderChart() {
  if (!canvas.value || !props.chartData) return

  if (chart) {
    chart.destroy()
    chart = null
  }

  chart = new Chart(canvas.value, {
    type: 'line',
    data: props.chartData,
    plugins: [eventMarkerPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,

      interaction: {
        mode: 'index',
        intersect: false
      },

      plugins: {
        legend: {
          display: true,
          position: 'top'
        },
        tooltip: {
          enabled: true,
          mode: 'index',
          intersect: false
        }
      },

      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          }
        }
      }
    }
  })
}

onMounted(renderChart)

watch(
  () => [
    props.chartData,
    props.events,
    props.granularity
  ],
  renderChart,
  { deep: true }
)

onBeforeUnmount(() => {
  if (chart) {
    chart.destroy()
    chart = null
  }
})
</script>

<style scoped>
canvas {
  width: 100%;
  height: 300px;
}
</style>