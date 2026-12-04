// jela-website/src/app/sitemap.ts
//
// Mapa sajta za pretrazivace: /sitemap.xml
// Stranice se dodaju u `pages`, blog postovi se povlace sami.

import type { MetadataRoute } from 'next'
import { routing } from '@/i18n/routing'
import { posts, blogPath, type Locale } from '@/content/blog/posts'

const SITE = 'https://jelenalazictattoo.com'

// Javne stranice. Licne stranice (/moj-kod, /r/...) i admin namerno nisu tu.
const pages: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '', priority: 1, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.8, changeFrequency: 'yearly' },
  { path: '/portfolio', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/blog', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/store', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/preporuci', priority: 0.6, changeFrequency: 'yearly' },
  { path: '/contact', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
]

function localized(path: string) {
  return (locale: Locale) =>
    `${SITE}${locale === routing.defaultLocale ? '' : `/${locale}`}${path}`
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticEntries = pages.flatMap(({ path, priority, changeFrequency }) => {
    const url = localized(path)
    return routing.locales.map((locale) => ({
      url: url(locale),
      lastModified: now,
      changeFrequency,
      priority,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, url(l)])),
      },
    }))
  })

  const postEntries = posts.flatMap((post) =>
    routing.locales.map((locale) => ({
      url: `${SITE}${blogPath(locale, post.content[locale].slug)}`,
      lastModified: new Date(post.updated ?? post.date),
      changeFrequency: 'yearly' as const,
      priority: 0.7,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, `${SITE}${blogPath(l, post.content[l].slug)}`])
        ),
      },
    }))
  )

  return [...staticEntries, ...postEntries]
}
