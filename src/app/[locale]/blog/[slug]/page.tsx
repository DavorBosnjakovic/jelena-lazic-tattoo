// jela-website/src/app/[locale]/blog/[slug]/page.tsx

import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link, redirect } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import { getPost, posts, blogPath, type Locale, type PostBlock } from '@/content/blog/posts'

const SITE = 'https://jelenalazictattoo.com'
const AUTHOR = 'Jelena Lazić'

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    posts.map((post) => ({ locale, slug: post.content[locale].slug }))
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const entry = getPost(locale as Locale, slug)
  if (!entry) return {}
  const { post, content } = entry

  // The same article under the other language has its own slug, so each
  // version points at the right counterpart.
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, blogPath(l, post.content[l].slug)])
  )

  return {
    title: content.metaTitle,
    description: content.metaDescription,
    keywords: content.keywords,
    authors: [{ name: AUTHOR }],
    alternates: {
      canonical: blogPath(locale as Locale, content.slug),
      languages: {
        ...languages,
        'x-default': blogPath(routing.defaultLocale, post.content[routing.defaultLocale].slug),
      },
    },
    openGraph: {
      type: 'article',
      siteName: 'Jelena Lazić Tattoo',
      locale: locale === 'sr' ? 'sr_RS' : 'en_US',
      title: content.metaTitle,
      description: content.metaDescription,
      url: blogPath(locale as Locale, content.slug),
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [AUTHOR],
      images: [{ url: post.ogImage, width: 1200, height: 630, alt: content.coverAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: content.metaTitle,
      description: content.metaDescription,
      images: [post.ogImage],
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

function Block({ block }: { block: PostBlock }) {
  switch (block.type) {
    case 'h2':
      return (
        <h2 id={block.id} className="text-2xl md:text-3xl font-heading mt-14 mb-5 scroll-mt-28">
          {block.text}
        </h2>
      )
    case 'p':
      return (
        <p className="text-lg leading-relaxed text-foreground/85 font-body mb-6">{block.text}</p>
      )
    case 'list':
      return (
        <ol className="list-none space-y-5 mb-8">
          {block.items.map((item, i) => (
            <li key={item.title} className="flex gap-4">
              <span className="font-heading text-accent text-xl leading-7 shrink-0 w-7">
                {i + 1}.
              </span>
              <span className="font-body text-lg leading-relaxed text-foreground/85">
                <strong className="font-semibold text-foreground">{item.title}</strong>
                {item.text ? ` - ${item.text}` : ''}
              </span>
            </li>
          ))}
        </ol>
      )
    case 'image':
      return (
        <figure className="my-12">
          <Image
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            sizes="(max-width: 768px) 100vw, 720px"
            className="w-full h-auto"
          />
          {block.caption && (
            <figcaption className="text-sm text-foreground/60 font-body mt-3">
              {block.caption}
            </figcaption>
          )}
        </figure>
      )
    case 'textImage':
      // Slika u uzoj koloni, tekst pored nje. Na telefonu jedno ispod drugog.
      return (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-7 md:gap-10 items-center my-12">
          <figure
            className={`md:col-span-2 m-0 ${block.side === 'right' ? 'md:order-2' : ''}`}
          >
            <Image
              src={block.src}
              alt={block.alt}
              width={block.width}
              height={block.height}
              sizes="(max-width: 768px) 100vw, 300px"
              className="w-full h-auto"
            />
            {block.caption && (
              <figcaption className="text-sm text-foreground/60 font-body mt-3">
                {block.caption}
              </figcaption>
            )}
          </figure>
          <div className="md:col-span-3">
            {block.paragraphs.map((text) => (
              <p
                key={text.slice(0, 40)}
                className="text-lg leading-relaxed text-foreground/85 font-body mb-5 last:mb-0"
              >
                {text}
              </p>
            ))}
          </div>
        </div>
      )
    case 'callout':
      return (
        <p className="border-l-2 border-accent pl-5 my-10 text-lg leading-relaxed font-body text-foreground/90">
          {block.text}
        </p>
      )
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const entry = getPost(locale as Locale, slug)

  // A post has its own address in each language. Arriving with the other
  // language's slug - a link shared from the other version, or a visitor
  // whose language cookie sends an English address to /sr - is the same post
  // asked for by its other name, so it goes to the address that exists
  // rather than to a 404.
  if (!entry) {
    const post = posts.find((p) =>
      routing.locales.some((other) => p.content[other].slug === slug)
    )
    if (post) redirect({ href: `/blog/${post.content[locale as Locale].slug}`, locale })
    notFound()
  }
  const { post, content } = entry
  const t = await getTranslations('blog')

  const url = `${SITE}${blogPath(locale as Locale, content.slug)}`

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: content.title,
      description: content.metaDescription,
      image: [`${SITE}${post.ogImage}`, `${SITE}${post.cover}`],
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      inLanguage: locale === 'sr' ? 'sr-Latn-RS' : 'en',
      author: { '@type': 'Person', name: AUTHOR, url: `${SITE}${locale === 'sr' ? '/sr' : ''}/about` },
      publisher: {
        '@type': 'Organization',
        name: 'Jelena Lazić Tattoo',
        logo: { '@type': 'ImageObject', url: `${SITE}/logos/logo-light-mode.webp` },
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      keywords: content.keywords,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Blog',
          item: `${SITE}${blogPath(locale as Locale)}`,
        },
        { '@type': 'ListItem', position: 2, name: content.title, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: content.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ]

  return (
    <div className="min-h-screen pt-24 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="container mx-auto">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/blog"
            className="inline-block text-sm font-body text-foreground/60 hover:text-accent transition-colors mb-8"
          >
            ← {t('back')}
          </Link>

          <h1 className="text-4xl md:text-5xl font-heading leading-tight mb-6">{content.title}</h1>

          <p className="text-sm uppercase tracking-widest font-body text-accent mb-10">
            <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
            <span className="text-foreground/40"> · {AUTHOR}</span>
            <span className="text-foreground/40"> · {content.readingTime}</span>
          </p>
        </div>

        <div className="max-w-3xl mx-auto mb-12">
          <Image
            src={post.cover}
            alt={content.coverAlt}
            width={1206}
            height={1601}
            sizes="(max-width: 1024px) 100vw, 900px"
            className="w-full aspect-[16/10] object-cover"
            priority
          />
        </div>

        <RevealOnScroll>
          <div className="max-w-3xl mx-auto">
            <p className="text-xl leading-relaxed font-body text-foreground/90 mb-10">
              {content.excerpt}
            </p>
            <span aria-hidden="true" className="brush-rule brush-rule-sm mb-10 w-32" />

            {content.blocks.map((block, i) => (
              <Block key={i} block={block} />
            ))}

            {/* Visible on the page and sent to Google as FAQ data, so the
                answers can show straight in the search result. */}
            <section className="mt-20">
              <h2 className="text-2xl md:text-3xl font-heading mb-8">{t('faqTitle')}</h2>
              <div className="space-y-7">
                {content.faq.map((item) => (
                  <div key={item.q}>
                    <h3 className="text-lg md:text-xl font-heading mb-2 text-accent">{item.q}</h3>
                    <p className="font-body text-foreground/85 leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="mt-20 pt-10 border-t border-border text-center">
              <h2 className="text-2xl md:text-3xl font-heading mb-3">{t('ctaTitle')}</h2>
              <p className="text-foreground/80 font-body mb-7">{t('ctaText')}</p>
              <Link href="/contact" className="btn">
                {t('ctaButton')}
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </article>
    </div>
  )
}
