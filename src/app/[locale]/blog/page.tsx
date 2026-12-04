// jela-website/src/app/[locale]/blog/page.tsx

import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import TypedHeading from '@/components/ui/TypedHeading'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import SplitLines from '@/components/ui/SplitLines'
import { getPosts, blogPath, type Locale } from '@/content/blog/posts'

const SITE = 'https://jelenalazictattoo.com'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'blog' })

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: {
      canonical: blogPath(locale as Locale),
      languages: {
        en: blogPath('en'),
        sr: blogPath('sr'),
        'x-default': blogPath(routing.defaultLocale),
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'Jelena Lazić Tattoo',
      locale: locale === 'sr' ? 'sr_RS' : 'en_US',
      title: t('metaTitle'),
      description: t('metaDescription'),
      url: blogPath(locale as Locale),
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Jelena Lazić Tattoo' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('metaTitle'),
      description: t('metaDescription'),
      images: ['/og-image.jpg'],
    },
  }
}

function formatDate(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale === 'sr' ? 'sr-Latn-RS' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('blog')
  const entries = getPosts(locale as Locale)
  const [featured, ...rest] = entries

  // Google reads this as the list of articles on the page.
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: entries.map(({ post, content }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE}${blogPath(locale as Locale, content.slug)}`,
      name: content.title,
    })),
  }

  return (
    <div className="min-h-screen pt-24 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />

      <div className="container mx-auto">
        <TypedHeading text={t('title')} />
        <RevealOnScroll>
          <SplitLines
            text={t('subtitle')}
            className="text-lg md:text-xl text-foreground/70 max-w-2xl mx-auto text-center -mt-10 mb-16"
          />
        </RevealOnScroll>

        {entries.length === 0 ? (
          <p className="text-center text-foreground/70 font-body py-20">{t('empty')}</p>
        ) : (
          <RevealOnScroll>
            <div className="max-w-6xl mx-auto">
              {/* The newest post gets the wide row, the rest fall into the
                  grid below it: left to right, row by row. */}
              <article className="reveal-up group mb-20">
                <Link
                  href={`/blog/${featured.content.slug}`}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center"
                >
                  <div className="overflow-hidden">
                    <Image
                      src={featured.post.cover}
                      alt={featured.content.coverAlt}
                      width={1200}
                      height={900}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105"
                      priority
                    />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-widest text-accent font-body mb-3">
                      <time dateTime={featured.post.date}>
                        {formatDate(featured.post.date, locale)}
                      </time>
                      <span className="text-foreground/40"> · {featured.content.readingTime}</span>
                    </p>
                    <h2 className="text-3xl md:text-4xl font-heading mb-4 transition-colors group-hover:text-accent">
                      {featured.content.title}
                    </h2>
                    <span aria-hidden="true" className="brush-rule brush-rule-sm mb-5 w-28" />
                    <p className="text-foreground/80 font-body leading-relaxed mb-6">
                      {featured.content.excerpt}
                    </p>
                    <span className="font-heading text-accent tracking-wide">
                      {t('readMore')} →
                    </span>
                  </div>
                </Link>
              </article>

              {rest.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                  {rest.map(({ post, content }) => (
                    <article key={post.id} className="reveal-up step-reveal group">
                      <Link href={`/blog/${content.slug}`}>
                        <div className="overflow-hidden mb-5">
                          <Image
                            src={post.cover}
                            alt={content.coverAlt}
                            width={800}
                            height={600}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                        <p className="text-xs uppercase tracking-widest text-accent font-body mb-2">
                          <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
                          <span className="text-foreground/40"> · {content.readingTime}</span>
                        </p>
                        <h2 className="text-2xl font-heading mb-3 transition-colors group-hover:text-accent">
                          {content.title}
                        </h2>
                        <p className="text-foreground/75 font-body leading-relaxed text-sm">
                          {content.excerpt}
                        </p>
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </RevealOnScroll>
        )}
      </div>
    </div>
  )
}
