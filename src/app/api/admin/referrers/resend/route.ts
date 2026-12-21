// jela-website/src/app/api/admin/referrers/resend/route.ts
// POST: re-send the code email (QR + status link) to an existing referrer,
// for clients who lost the original email.

import { NextRequest, NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/admin-auth'
import { getServiceClient } from '@/lib/supabase-server'
import { Referrer } from '@/lib/referral'
import { referralEmails } from '@/lib/referral-emails'
import { getResendClient, EMAIL_CONFIG } from '@/lib/resend'

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin(request)
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })

  let body: { referrerId?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
  if (!body.referrerId) {
    return NextResponse.json({ error: 'Missing referrerId' }, { status: 400 })
  }

  const supabase = getServiceClient()
  const { data: referrer, error } = await supabase
    .from('referrers')
    .select('*')
    .eq('id', body.referrerId)
    .single()

  if (error || !referrer) {
    return NextResponse.json({ error: 'Klijent nije pronađen' }, { status: 404 })
  }

  try {
    const resend = getResendClient()
    const template = referralEmails.codeCreated({
      name: (referrer as Referrer).name,
      code: (referrer as Referrer).code,
      secret: (referrer as Referrer).secret,
    })
    const { error: emailError } = await resend.emails.send({
      from: EMAIL_CONFIG.from,
      to: [(referrer as Referrer).email],
      subject: template.subject,
      html: template.html,
    })
    if (emailError) throw emailError
  } catch (e) {
    console.error('Resend code email error:', e)
    return NextResponse.json({ error: 'Slanje emaila nije uspelo' }, { status: 502 })
  }

  return NextResponse.json({ sent: true })
}
