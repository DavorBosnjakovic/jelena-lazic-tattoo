// jela-website/src/app/api/portfolio-images/route.ts

import { NextResponse } from 'next/server'
import { portfolioImages } from '@/generated/portfolio-images'

// Lista se pravi u build vremenu (scripts/generate-portfolio-list.mjs).
// Ubaci `portfolio-*.jpg` u public/portfolio/ i redeployuj - pokupi se samo.
export const dynamic = 'force-static'

export async function GET() {
  return NextResponse.json({ images: portfolioImages })
}
