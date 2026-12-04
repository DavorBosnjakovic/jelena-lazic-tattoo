// Pravi listu portfolio slika u build vremenu.
// Cloudflare Workers nema fajl sistem, pa se lista ne moze citati u runtimeu.
// Ubaci novu portfolio-*.jpg u public/portfolio/ i build je pokupi sam.

import { readdirSync, writeFileSync } from 'fs'
import path from 'path'

const dir = path.join(process.cwd(), 'public', 'portfolio')
const out = path.join(process.cwd(), 'src', 'generated', 'portfolio-images.ts')

let files = []
try {
  files = readdirSync(dir)
} catch {
  files = []
}

const images = files
  .filter((name) => /^portfolio-.*\.(jpe?g|png|webp)$/i.test(name))
  .sort()
  .map((name) => ({ name, url: `/portfolio/${name}` }))

writeFileSync(
  out,
  `// GENERISAN FAJL - ne uredjuj rucno.\n` +
    `// Pravi ga scripts/generate-portfolio-list.mjs pri svakom buildu.\n\n` +
    `export const portfolioImages = ${JSON.stringify(images, null, 2)} as const\n`
)

console.log(`portfolio: ${images.length} slika upisano u src/generated/portfolio-images.ts`)
