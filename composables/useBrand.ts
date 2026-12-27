type BrandSettings = {
  primaryColor: string
  backgroundColor: string
  textColor: string
  accentColor: string
  fontFamily: string
  titleFontFamily: string
  maintenanceMode: boolean
}

export function useBrand() {
  const settings = useState<BrandSettings | null>('brand_settings', () => null)
  const loading = useState<boolean>('brand_loading', () => false)
  const error = useState<any>('brand_error', () => null)

  // GET brand settings
  async function loadBrand(force = false) {
    if (!force && (settings.value || loading.value)) return

    loading.value = true
    error.value = null
    try {
      settings.value = await $fetch<BrandSettings>('/api/admin/brand')
    } catch (err) {
      console.error('Failed to load brand settings:', err)
      error.value = err
    } finally {
      loading.value = false
    }
  }

  // PUT brand settings
  async function saveBrand(newSettings: BrandSettings) {
    loading.value = true
    error.value = null
    try {
      settings.value = await $fetch<BrandSettings>('/api/admin/brand', {
        method: 'PUT',
        body: newSettings
      })
    } catch (err) {
      console.error('Failed to save brand settings:', err)
      error.value = err
    } finally {
      loading.value = false
    }
  }

  return {
    settings,
    loading,
    error,
    loadBrand,
    saveBrand
  }
}
