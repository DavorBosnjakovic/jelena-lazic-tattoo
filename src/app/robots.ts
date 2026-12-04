// jela-website/src/app/robots.ts - /robots.txt

import type { MetadataRoute } from 'next'

const SITE = 'https://jelenalazictattoo.com'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Licne stranice preporuka i admin nemaju sta da traze u pretrazi.
      disallow: ['/admin', '/api/', '/moj-kod/', '/r/', '/sr/moj-kod/', '/sr/r/'],
    },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  }
}
