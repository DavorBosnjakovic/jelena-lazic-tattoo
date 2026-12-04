// jela-website/src/content/blog/posts.ts
//
// Blog sadrzaj. Jedan post = jedan unos u `posts` nizu ispod.
// Za novi post: kopiraj postojeci unos, promeni `id`, `date`, slike i tekst.
// Posle dodavanja nista drugo ne treba - lista, stranica posta, sitemap i
// SEO podaci se generisu sami.

import { routing } from '@/i18n/routing'

export type Locale = (typeof routing.locales)[number]

/** Jedan deo teksta u postu. */
export type PostBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string; id: string }
  | { type: 'list'; items: { title: string; text?: string }[] }
  | { type: 'image'; src: string; alt: string; caption?: string; width: number; height: number }
  // Manja slika sa tekstom pored nje. Na telefonu slika ide iznad teksta.
  | {
      type: 'textImage'
      src: string
      alt: string
      caption?: string
      width: number
      height: number
      /** Strana na kojoj stoji slika na sirokom ekranu. */
      side: 'left' | 'right'
      /** Pasusi koji stoje pored slike. */
      paragraphs: string[]
    }
  | { type: 'callout'; text: string }

/** Post na jednom jeziku. */
export type PostContent = {
  /** Deo adrese: /blog/<slug>. Latinica bez kvacica, reci spojene crticom. */
  slug: string
  title: string
  /** Kratak uvod - stoji na listi postova i u OG opisu. */
  excerpt: string
  /** Naslov u Google rezultatu. Do ~60 znakova. */
  metaTitle: string
  /** Opis u Google rezultatu. 140-160 znakova. */
  metaDescription: string
  keywords: string
  coverAlt: string
  readingTime: string
  blocks: PostBlock[]
  /** Pitanja i odgovori - salju se Google-u kao FAQ podaci. */
  faq: { q: string; a: string }[]
}

export type Post = {
  /** Spaja jezicke verzije istog posta. Ne menja se posle objave. */
  id: string
  /** ISO datum objave, npr. '2026-11-30'. */
  date: string
  /** Datum poslednje izmene, ako je bilo izmena. */
  updated?: string
  cover: string
  /** Slika za deljenje na mrezama, 1200x630. */
  ogImage: string
  content: Record<Locale, PostContent>
}

export const posts: Post[] = [
  {
    id: 'nega-tetovaze',
    date: '2026-11-30',
    cover: '/blog/nega-tetovaze-pranje.webp',
    ogImage: '/blog/nega-tetovaze-og.jpg',
    content: {
      sr: {
        slug: 'nega-tetovaze-pre-i-posle-tetoviranja',
        title: 'Šta (ne) bi trebalo da radite pre i posle tetoviranja',
        excerpt:
          'Zdrava koža pre termina i pravilna nega posle njega odlučuju kako će tetovaža izgledati kada potpuno zaraste. Evo šta se radi, a šta se izbegava.',
        metaTitle: 'Nega tetovaže: šta raditi pre i posle tetoviranja',
        metaDescription:
          'Kako pripremiti kožu pre tetoviranja i kako negovati svežu tetovažu: pranje, krema, šta izbegavati dok ne zaraste i kada se javiti lekaru. Saveti tatu umetnice iz Beograda.',
        keywords:
          'nega tetovaže, zarastanje tetovaže, pre tetoviranja, posle tetoviranja, kako prati tetovažu, sveža tetovaža, tetoviranje Beograd, tatu saveti',
        coverAlt: 'Pranje sveže tetovaže pod mlazom vode',
        readingTime: '4 min čitanja',
        blocks: [
          {
            type: 'p',
            text: 'Tetoviranje podrazumeva unošenje pigmenta u kožu i zato je važno da pre izrade tetovaže koža bude zdrava, kao i da se nakon tetoviranja pravilno neguje. Tetovaža se radi na koži koja je čista, bez posekotina, osipa, opekotina od sunca ili drugih znakova iritacije. Ukoliko imate infekciju ili bilo koje kožno oboljenje, odlaganje termina je najbolja opcija.',
          },
          { type: 'h2', text: 'Kako da dođete na termin', id: 'pre-termina' },
          {
            type: 'textImage',
            side: 'left',
            src: '/blog/nega-tetovaze-studio.webp',
            alt: 'Jelena Lazić tetovira klijenta u studiju u Beogradu',
            caption: 'Rad u studiju.',
            width: 1587,
            height: 1587,
            paragraphs: [
              'Super je kad dođete na termin odmorni i hidrirani, naspavani, i kad pojedete jak doručak. Ako dođete mamurni, to je definitivno najgora opcija za vas, tako da je unos alkohola prethodnog dana zaista loša ideja.',
              'Alkohol u toku tetoviranja se takođe ne preporučuje, jer može da pojača krvarenje i oteža ceo postupak. Istina je da je skoro svaki tattoo artist prekršio to pravilo dok se i sam tetovirao, termin sa kolegama je svojevrsna zabava... ali šalu na stranu, na terminu u studiju svi su trezni i ne sme da bude pijanih mušterija.',
            ],
          },
          { type: 'h2', text: 'Brijanje prepustite tattoo artistu', id: 'brijanje' },
          {
            type: 'textImage',
            side: 'right',
            src: '/blog/nega-tetovaze-brijanje.webp',
            alt: 'Nanošenje kreme za brijanje na nogu pre uklanjanja dlaka',
            caption: 'Uklanjanje dlaka ostaje za dan termina.',
            width: 1361,
            height: 1601,
            paragraphs: [
              'Uklanjanje dlaka sa mesta koje se tetovira najbolje je prepustiti tattoo artistu na dan termina, jer se prečesto dešavaju iritacija, bubuljice i ranice kad to radite sami ujutru ili veče pred vaš termin.',
            ],
          },
          {
            type: 'h2',
            text: 'Posle tetoviranja nega odlučuje o krajnjem izgledu',
            id: 'posle-tetoviranja',
          },
          {
            type: 'p',
            text: 'Nakon tetoviranja nega sveže tetovaže je izuzetno važna i odlučuje o finalnom izgledu tetovaže kada ona potpuno zaraste. Nekad je najlakše okriviti tattoo majstora za loše zarastanje, a lako se postane neodgovoran prema sopstvenom telu nakon tetoviranja. Tetovažu je neophodno prati i mazati, imati svest o pojačanoj higijeni, jer i to je vrsta rane podložna infekcijama i spoljašnjim uticajima.',
          },
          { type: 'h2', text: 'Kako se pere i maže sveža tetovaža', id: 'pranje-i-krema' },
          {
            type: 'p',
            text: 'Tetovaža se pere pod tekućom vodom (tuš, česma i slično) blagim sapunom ili gelom, koji ne sadrže kuglice za piling ili neke parfeme. Pere se od prvog dana nekoliko puta dnevno, i namaže se tankim slojem kreme koju je preporučio tattoo artist.',
          },
          {
            type: 'p',
            text: 'Ne stavlja se kilo kreme na kožu, nego izuzetno tanak sloj, jer se u suprotnom koža uguši, ne diše i ne zarasta kako treba.',
          },
          { type: 'h2', text: 'Šta izbegavati dok tetovaža ne zaraste', id: 'sta-izbegavati' },
          {
            type: 'list',
            items: [
              {
                title: 'Potapanje u vodu',
                text: 'Bazeni, more, jezero, kade, đakuziji. Kratko tuširanje je u redu.',
              },
              {
                title: 'Direktno sunce, solarijum i sunčanje',
                text: 'Nakon zarastanja preporučuje se krema sa zaštitnim faktorom. Čak i ako se inače ne mažete takvim kremama, bilo bi poželjno zaštititi tetovažu, pogotovo u toku prvog leta nakon tetoviranja.',
              },
              {
                title: 'Grebanje, češanje i čupkanje noktima',
                text: 'Kao i trljanje sunđerom ili peškirom.',
              },
              {
                title: 'Tesnu i sintetičku odeću',
                text: 'Kao i neopranu odeću.',
              },
              {
                title: 'Kontakt sa prljavštinom',
                text: 'Životinjska dlaka, nokti i zubi, kao i dodirivanje prljavim rukama.',
              },
            ],
          },
          { type: 'h2', text: 'Kada da se javite lekaru', id: 'lekar' },
          {
            type: 'p',
            text: 'Normalno je da je prvih nekoliko dana tetovaža bolna na dodir, crvena i blago otečena. Ako se crvenilo i bol pojačavaju, ako se pojavi temperatura ili osip, obavezno se obratite lekaru.',
          },
          {
            type: 'p',
            text: 'Uz pažljivu negu i strpljenje, koža će imati najbolje uslove da zarasta, i imaćete tetovažu kakvu ste želeli.',
          },
          {
            type: 'callout',
            text: 'Ukoliko zaboravite bilo koji korak u procesu zarastanja, slobodno kontaktirajte svog tattoo artistu da vas podseti. Ne tražite savete po internetu.',
          },
        ],
        faq: [
          {
            q: 'Smem li da se kupam u moru ili bazenu posle tetoviranja?',
            a: 'Ne dok tetovaža potpuno ne zaraste. Izbegava se svako potapanje u vodu: bazeni, more, jezero, kada i đakuzi. Kratko tuširanje je u redu.',
          },
          {
            q: 'Da li sam da obrijem mesto pre termina?',
            a: 'Ne. Uklanjanje dlaka najbolje je prepustiti tattoo artistu na dan termina, jer brijanje kod kuće često ostavi iritaciju, bubuljice i ranice.',
          },
          {
            q: 'Koliko kreme se stavlja na svežu tetovažu?',
            a: 'Izuzetno tanak sloj kreme koju je preporučio tattoo artist. Debeo sloj uguši kožu, ona ne diše i ne zarasta kako treba.',
          },
          {
            q: 'Smem li da pijem alkohol pre tetoviranja?',
            a: 'Ne. Alkohol prethodnog dana i tokom tetoviranja može da pojača krvarenje i oteža ceo postupak. Na terminu u studiju svi su trezni.',
          },
          {
            q: 'Kada posle tetoviranja treba da se javim lekaru?',
            a: 'Prvih nekoliko dana tetovaža je normalno bolna na dodir, crvena i blago otečena. Ako se crvenilo i bol pojačavaju ili se pojave temperatura i osip, obratite se lekaru.',
          },
        ],
      },
      en: {
        slug: 'tattoo-aftercare-before-and-after',
        title: 'What to do (and not do) before and after getting tattooed',
        excerpt:
          'Healthy skin before your appointment and proper aftercare afterwards decide how the tattoo looks once it has fully healed. Here is what to do, and what to avoid.',
        metaTitle: 'Tattoo aftercare: what to do before and after',
        metaDescription:
          'How to prepare your skin before a tattoo and care for a fresh one: washing, cream, what to avoid while it heals and when to see a doctor. Advice from a Belgrade tattoo artist.',
        keywords:
          'tattoo aftercare, healing tattoo, before getting a tattoo, after getting a tattoo, how to wash a new tattoo, fresh tattoo care, tattoo Belgrade',
        coverAlt: 'Washing a fresh tattoo under running water',
        readingTime: '4 min read',
        blocks: [
          {
            type: 'p',
            text: 'Tattooing means putting pigment into the skin, so it matters that the skin is healthy before the work starts and that it is cared for properly afterwards. A tattoo is done on clean skin, free of cuts, rashes, sunburn or any other sign of irritation. If you have an infection or any skin condition, postponing the appointment is the best option.',
          },
          { type: 'h2', text: 'How to arrive for your appointment', id: 'before' },
          {
            type: 'textImage',
            side: 'left',
            src: '/blog/nega-tetovaze-studio.webp',
            alt: 'Jelena Lazić tattooing a client in her Belgrade studio',
            caption: 'At work in the studio.',
            width: 1587,
            height: 1587,
            paragraphs: [
              'It is great when you arrive rested and hydrated, with a good night of sleep behind you and a solid breakfast in you. Arriving hungover is easily the worst option for you, which makes drinking the day before a genuinely bad idea.',
              'Alcohol during the session is not recommended either, as it can increase bleeding and make the whole process harder. Truth be told, almost every tattoo artist has broken that rule while being tattooed themselves, a session with colleagues is a party of sorts... but joking aside, at an appointment in the studio everyone is sober, and there is no room for drunk clients.',
            ],
          },
          { type: 'h2', text: 'Leave the shaving to your tattoo artist', id: 'shaving' },
          {
            type: 'textImage',
            side: 'right',
            src: '/blog/nega-tetovaze-brijanje.webp',
            alt: 'Applying shaving cream to a leg before hair removal',
            caption: 'Hair removal waits for the day of the appointment.',
            width: 1361,
            height: 1601,
            paragraphs: [
              'Removing hair from the area being tattooed is best left to the tattoo artist on the day of the appointment. Doing it yourself that morning or the evening before too often leaves irritation, spots and small cuts behind.',
            ],
          },
          { type: 'h2', text: 'Aftercare decides the final look', id: 'aftercare' },
          {
            type: 'p',
            text: 'Caring for a fresh tattoo is extremely important and it decides how the tattoo looks once it has healed completely. Blaming the artist for poor healing is sometimes the easiest thing to do, and it is just as easy to become careless with your own body after the session. A tattoo has to be washed and moisturised, with real attention to hygiene, because it is a kind of wound and open to infection and outside influences.',
          },
          { type: 'h2', text: 'How to wash and moisturise a fresh tattoo', id: 'washing' },
          {
            type: 'p',
            text: 'A tattoo is washed under running water (shower, tap and so on) with a mild soap or gel that contains no exfoliating beads or perfumes. Wash it from the first day, several times a day, and apply a thin layer of the cream your tattoo artist recommended.',
          },
          {
            type: 'p',
            text: 'Do not pile cream onto the skin. Use an extremely thin layer, because a thick one suffocates the skin, it cannot breathe and it will not heal the way it should.',
          },
          { type: 'h2', text: 'What to avoid until the tattoo heals', id: 'avoid' },
          {
            type: 'list',
            items: [
              {
                title: 'Soaking in water',
                text: 'Pools, the sea, lakes, baths, jacuzzis. A short shower is fine.',
              },
              {
                title: 'Direct sun, tanning beds and sunbathing',
                text: 'Once healed, sunscreen is recommended. Even if you do not normally use it, protecting the tattoo is worth it, especially through the first summer after getting it.',
              },
              {
                title: 'Scratching and picking with your nails',
                text: 'And no rubbing with a sponge or towel either.',
              },
              {
                title: 'Tight and synthetic clothing',
                text: 'Unwashed clothing too.',
              },
              {
                title: 'Contact with dirt',
                text: 'Animal hair, claws and teeth, and touching the tattoo with dirty hands.',
              },
            ],
          },
          { type: 'h2', text: 'When to see a doctor', id: 'doctor' },
          {
            type: 'p',
            text: 'It is normal for a tattoo to be sore to the touch, red and slightly swollen for the first few days. If the redness and pain keep getting worse, or if a fever or rash appears, see a doctor.',
          },
          {
            type: 'p',
            text: 'With careful aftercare and some patience, your skin gets the best possible conditions to heal, and you get the tattoo you wanted.',
          },
          {
            type: 'callout',
            text: 'If you forget any step of the healing process, feel free to contact your tattoo artist for a reminder. Do not go looking for advice on the internet.',
          },
        ],
        faq: [
          {
            q: 'Can I swim in the sea or a pool after getting a tattoo?',
            a: 'Not until the tattoo has healed completely. Avoid soaking it in water of any kind: pools, the sea, lakes, baths and jacuzzis. A short shower is fine.',
          },
          {
            q: 'Should I shave the area before my appointment?',
            a: 'No. Hair removal is best left to the tattoo artist on the day of the appointment, because shaving at home often leaves irritation, spots and small cuts.',
          },
          {
            q: 'How much cream should I put on a fresh tattoo?',
            a: 'An extremely thin layer of the cream your tattoo artist recommended. A thick layer suffocates the skin, so it cannot breathe or heal properly.',
          },
          {
            q: 'Can I drink alcohol before getting tattooed?',
            a: 'No. Alcohol the day before and during the session can increase bleeding and make the process harder. At an appointment in the studio everyone is sober.',
          },
          {
            q: 'When should I see a doctor after getting a tattoo?',
            a: 'For the first few days a tattoo is normally sore, red and slightly swollen. If the redness and pain keep increasing, or a fever or rash appears, see a doctor.',
          },
        ],
      },
    },
  },
]

/**
 * Puna adresa stranice unutar sajta, sa prefiksom jezika.
 * Koristi se za canonical, hreflang i sitemap - ne za obicne linkove
 * (za njih je `Link` iz @/i18n/navigation, on sam dodaje jezik).
 */
export function blogPath(locale: Locale, slug?: string) {
  const base = locale === routing.defaultLocale ? '' : `/${locale}`
  return slug ? `${base}/blog/${slug}` : `${base}/blog`
}

/** Svi postovi za jedan jezik, najnoviji prvi. */
export function getPosts(locale: Locale) {
  return [...posts]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map((post) => ({ post, content: post.content[locale] }))
}

/** Jedan post po adresi. Vraca undefined ako slug ne postoji. */
export function getPost(locale: Locale, slug: string) {
  const post = posts.find((p) => p.content[locale].slug === slug)
  return post ? { post, content: post.content[locale] } : undefined
}
