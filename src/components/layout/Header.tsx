// jela-website/src/components/layout/Header.tsx

'use client'

import { useState, useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import Image from 'next/image'
import { Menu, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import ThemeToggle from './ThemeToggle'
import LocaleSwitcher from './LocaleSwitcher'
import SocialIcon from '@/components/ui/SocialIcon'

const navItems = [
  { key: 'about', href: '/about' },
  { key: 'portfolio', href: '/portfolio' },
  { key: 'blog', href: '/blog' },
  { key: 'refer', href: '/preporuci' },
  { key: 'contact', href: '/contact' },
] as const

// The same set the footer carries, in the same order.
const socialLinks = [
  { name: 'Instagram', url: 'https://www.instagram.com/jelena_lazic_tattoo', icon: '/social/instagram.webp' },
  { name: 'Facebook', url: 'https://www.facebook.com/jelenalazictattoo', icon: '/social/facebook.webp' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@jelenalazictattoo', icon: '/social/tiktok.webp' },
  { name: 'Inkformer', url: 'https://inkformer.com/artist/jelenalazictattoo', icon: '/social/inkformer.svg', color: '#CC0000' },
  { name: 'WhatsApp', url: 'https://wa.me/381615849416', icon: '/social/whatsapp.webp' },
  { name: 'Telegram', url: 'https://t.me/+381615849416', icon: '/social/telegram.webp' },
]

export default function Header() {
  const t = useTranslations('nav')
  const tFooter = useTranslations('footer')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const headerRef = useRef<HTMLElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const panelContentsRef = useRef<HTMLDivElement | null>(null)

  // The home page opens on a full-screen hero with nothing over it, so the
  // header is not there at rest - it assembles as soon as the visitor starts
  // to scroll away from it. Everywhere else it is simply present.
  const overHero = pathname === '/'

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const header = headerRef.current
    if (!header) return

    // Only what is actually on screen counts towards the stagger. Counting
    // the hidden ones too meant that on a phone, where the four nav links are
    // not rendered, the logo was first and the menu button seventh - six steps
    // apart, for two things sitting side by side.
    // Whether the element takes up any space at all, rather than what its own
    // `display` says. The four nav links sit inside a container that is hidden
    // on a phone, and asking each link reports the link's own display, not its
    // parent's - so all six counted, and the menu button ended up six steps
    // behind a logo standing right next to it.
    const visible = () =>
      Array.from(header.querySelectorAll<HTMLElement>('[data-rise]')).filter(
        (part) => part.getClientRects().length > 0
      )

    let parts = visible()

    const clear = () => {
      header.style.backgroundColor = ''
      header.style.pointerEvents = ''
      parts.forEach((part) => {
        part.style.transition = ''
        part.style.transform = ''
        part.style.opacity = ''
      })
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      clear()
      return
    }

    // Soft at both ends, even through the middle.
    const ease = (value: number) => value * value * (3 - 2 * value)
    const clamp = (value: number) => Math.min(1, Math.max(0, value))

    // Where every part stands at a given point in the sequence. The same
    // arithmetic serves both pages: on the home page the progress comes from
    // the scroll away from the hero, everywhere else from a clock.
    const place = (progress: number) => {
      const viewport = window.innerHeight
      if (parts.length === 0) parts = visible()

      // A part takes 0.3 to arrive, so the last one has to set off by 0.7 or
      // the run ends with it still in flight - left hanging below the bar at
      // part opacity, which is what an eighth part did. Seven fit at the
      // 0.115 the sequence was tuned to; beyond that the gap closes up on
      // its own so the row always lands inside the run.
      const gap = parts.length > 1 ? Math.min(0.115, 0.7 / (parts.length - 1)) : 0

      parts.forEach((part, index) => {
        // Well apart, and each one quick. At a step of 0.07 against a climb
        // lasting 0.55 the parts overlapped almost entirely, and a row that
        // is nine tenths in flight together reads as one block arriving, not
        // as seven things arriving one after another. Seven parts at a step
        // of 0.115 leaves the last of them setting off at 0.69 and home by
        // 0.99, so the whole row still lands inside the run it is given.
        const start = index * gap
        const risen = ease(clamp((progress - start) / 0.3))

        if (risen === 1) {
          // Hand the element back to its own stylesheet. Leaving an inline
          // transform behind would permanently block the hover scale.
          part.style.transition = ''
          part.style.transform = ''
          part.style.opacity = ''
          return
        }

        // These elements carry a `transition` class for their hover states.
        // Left on, it would stretch every write over 200ms and the climb
        // would lag behind whatever is driving it.
        part.style.transition = 'none'
        // Each one starts a little short of the one before it, so the row
        // never travels as a single block.
        const distance = viewport * (0.95 - index * 0.035)
        part.style.transform = `translate3d(0, ${(distance * (1 - risen)).toFixed(1)}px, 0)`
        part.style.opacity = String(risen)
      })
    }

    // The row is played off a clock, the home page included. Tied to the
    // scroll it waits for a scroll that on a short page never comes, and on
    // the home page it held the bar hostage to the visitor moving the wheel.
    const RUN = 1200
    let frame = 0
    let startedAt = 0
    let safety = 0

    const step = (now: number) => {
      if (!startedAt) startedAt = now
      const progress = clamp((now - startedAt) / RUN)
      place(progress)
      if (progress < 1) frame = window.requestAnimationFrame(step)
      else frame = 0
    }

    const assemble = () => {
      // Handed back to the stylesheet: over the hero it was held off while
      // the row was out of sight.
      header.style.pointerEvents = ''
      frame = window.requestAnimationFrame(step)

      // A tab opened in the background is never given a frame, and the bar
      // would sit invisible until somebody looked at it. This puts it home
      // regardless.
      safety = window.setTimeout(() => {
        if (frame) window.cancelAnimationFrame(frame)
        frame = 0
        place(1)
      }, RUN + 900)
    }

    place(0)

    const onResize = () => {
      parts = visible()
    }
    window.addEventListener('resize', onResize, { passive: true })

    let paint: (() => void) | undefined
    let watcher: MutationObserver | undefined
    let wait = 0

    if (overHero) {
      // Over the hero the bar carries no colour of its own; it darkens as the
      // page moves away from the hero. That part still follows the scroll -
      // only the row inside it no longer does.
      paint = () => {
        const progress = clamp(window.scrollY / (window.innerHeight * 0.45))
        header.style.backgroundColor = `rgb(var(--color-background) / ${(progress * 0.85).toFixed(3)})`
      }
      paint()
      window.addEventListener('scroll', paint, { passive: true })

      // Nothing reaches a bar that is not there yet.
      header.style.pointerEvents = 'none'

      // The intro puts `intro-done` on the document when it clears, whether
      // it ran to the end or the visitor cut it short, and the wordmark then
      // spirals up over 1.9s. The row sets off while that is still settling,
      // so it arrives just behind the logo rather than racing it.
      const AFTER_INTRO = 1200
      const done = () => document.documentElement.classList.contains('intro-done')

      const follow = () => {
        window.clearTimeout(wait)
        wait = window.setTimeout(assemble, AFTER_INTRO)
      }

      if (done()) {
        follow()
      } else {
        // Should the intro never hand over - no script, storage refused - the
        // bar still arrives rather than staying invisible and unclickable.
        wait = window.setTimeout(assemble, 6000)

        watcher = new MutationObserver(() => {
          if (!done()) return
          watcher?.disconnect()
          follow()
        })
        watcher.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class'],
        })
      }
    } else {
      assemble()
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.clearTimeout(safety)
      window.clearTimeout(wait)
      watcher?.disconnect()
      if (paint) window.removeEventListener('scroll', paint)
      window.removeEventListener('resize', onResize)
      clear()
    }
  }, [overHero])

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
  }, [mobileMenuOpen])

  // The panel opens to the height of what is in it. The contents are not
  // themselves height constrained - only the panel around them clips - so
  // this reads true even while the panel is shut.
  useEffect(() => {
    const panel = panelRef.current
    const contents = panelContentsRef.current
    if (!panel || !contents) return

    const measure = () => {
      // Held to what is left of the screen under the bar. Past that the panel
      // scrolls, rather than running off the bottom with the contacts on it.
      const room = window.innerHeight - 80
      const height = Math.min(contents.scrollHeight, room)
      panel.style.setProperty('--menu-h', `${height}px`)
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [mobileMenuOpen, pathname])

  return (
    <header
      ref={headerRef}
      className={`${overHero ? 'fixed inset-x-0 top-0' : 'sticky top-0'} z-50 ${
        scrolled ? 'backdrop-blur-md' : ''
      } ${overHero ? '' : scrolled ? 'bg-background/80 shadow-sm' : 'bg-background'}`}
    >
      <div className="container mx-auto">
        <div className="flex h-20 items-center justify-between">
          <Link
            data-rise
            href="/"
            aria-label={t('homeAria')}
            className="relative h-10 w-auto transition-transform duration-200 hover:scale-102"
          >
            <Image
              src="/logos/logo-light-mode.webp"
              alt="Jelena Lazić Tattoo"
              width={120}
              height={40}
              className="h-10 w-auto dark:hidden"
              priority
            />
            <Image
              src="/logos/logo-dark-mode.webp"
              alt="Jelena Lazić Tattoo"
              width={120}
              height={40}
              className="h-10 w-auto hidden dark:block"
              priority
            />
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                data-rise
                key={item.href}
                href={item.href}
                className={`font-nav text-base font-medium transition-all duration-200 hover:scale-105 ${
                  pathname === item.href
                    ? 'text-accent scale-105 font-semibold'
                    : 'text-foreground hover:text-hover'
                }`}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          {/* Marked one by one, not on the box around them. Marked on the box
              the pair counted as a single part and the two switches arrived
              together while everything else came in one at a time. */}
          <div className="hidden md:flex items-center gap-5">
            <span data-rise className="inline-flex">
              <LocaleSwitcher />
            </span>
            <span data-rise className="inline-flex">
              <ThemeToggle />
            </span>
          </div>

          <button
            data-rise
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="group md:hidden text-foreground"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 icon-glow" />
            ) : (
              <Menu className="w-6 h-6 icon-glow" />
            )}
          </button>
        </div>
      </div>

      {/* The menu drops out from under the bar. Always in the document, so it
          can be watched closing as well as opening; `inert` keeps the closed
          panel out of the way of the keyboard and the screen reader. */}
      <div
        id="mobile-menu"
        ref={panelRef}
        inert={!mobileMenuOpen}
        className={`mobile-menu md:hidden ${mobileMenuOpen ? 'is-open' : ''}`}
      >
        <div ref={panelContentsRef}>
          <div className="container mx-auto pt-4 pb-8">
            <nav className="font-nav">
              {navItems.map((item, index) => (
                <div
                  key={item.href}
                  className="menu-item"
                  style={{ '--d': index } as CSSProperties}
                >
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    className={`menu-link ${pathname === item.href ? 'is-active' : ''}`}
                  >
                    {t(item.key)}
                  </Link>
                </div>
              ))}
            </nav>

            {/* The row inside the riser, not on it - the riser is forced to
                be a block so it can be clipped. */}
            <div
              className="menu-item"
              style={{ '--d': navItems.length } as CSSProperties}
            >
              <div>
                <div className="flex items-center justify-center gap-6 pt-6">
                  <LocaleSwitcher />
                  <ThemeToggle />
                </div>
              </div>
            </div>

            {/* The foot does not arrive like a line of the menu. The logo
                waits until every line has landed and then simply appears, the
                address slides in from the left, and the icons are dealt in
                from off to the side the way they are on the Contact page. */}
            <div className="mt-7 pt-7 border-t border-border text-center">
              <Link
                href="/"
                aria-label={t('homeAria')}
                className="menu-logo inline-block"
              >
                <Image
                  src="/logos/logo-light-mode.webp"
                  alt="Jelena Lazić Tattoo"
                  width={180}
                  height={60}
                  className="h-14 w-auto dark:hidden"
                />
                <Image
                  src="/logos/logo-dark-mode.webp"
                  alt="Jelena Lazić Tattoo"
                  width={180}
                  height={60}
                  className="h-14 w-auto hidden dark:block"
                />
              </Link>

              <div className="menu-contact mt-5">
                <p className="text-sm text-foreground/70">{tFooter('location')}</p>
                <a
                  href="tel:+381615849416"
                  className="block text-sm text-foreground/70 hover:text-accent transition-colors"
                >
                  +381 61 584 9416
                </a>
              </div>

              <div className="flex justify-center gap-5 mt-5">
                {socialLinks.map((social, i) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    style={{ '--i': i } as CSSProperties}
                    className="menu-social group w-6 h-6 text-foreground/70"
                  >
                    <SocialIcon
                      icon={social.icon}
                      name={social.name}
                      color={social.color}
                      className="w-full h-full"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
