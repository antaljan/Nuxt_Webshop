type SitemapPage = {
  loc: string
  lastmod?: string
}

type SitemapAlternate = {
  hreflang: string
  href: string
}

type SitemapEntry = SitemapPage & {
  alternatives: SitemapAlternate[]
}

export default defineEventHandler(async () => {
  const result = await $fetch<{
    ok: boolean
    items: SitemapPage[]
  }>('/api/page/sitemap')

  if (!result.ok) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Failed to load sitemap pages'
    })
  }

  const baseUrl = 'https://antaligyongyi.hu'

  return result.items.flatMap((page): SitemapEntry[] => {
    const path = page.loc === '/'
      ? ''
      : `/${page.loc.replace(/^\/+|\/+$/g, '')}`

    const huUrl = `${baseUrl}${path || '/'}`
    const enUrl = `${baseUrl}/en${path}`
    const deUrl = `${baseUrl}/de${path}`

    const alternatives: SitemapAlternate[] = [
      { hreflang: 'hu-HU', href: huUrl },
      { hreflang: 'en-US', href: enUrl },
      { hreflang: 'de-DE', href: deUrl },
      { hreflang: 'x-default', href: huUrl }
    ]

    return [
      {
        loc: huUrl,
        lastmod: page.lastmod,
        alternatives
      },
      {
        loc: enUrl,
        lastmod: page.lastmod,
        alternatives
      },
      {
        loc: deUrl,
        lastmod: page.lastmod,
        alternatives
      }
    ]
  })
})