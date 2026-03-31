import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const oauthError = url.searchParams.get('error')
  const oauthDescription = url.searchParams.get('error_description')

  if (oauthError) {
    const message =
      oauthDescription?.replace(/\+/g, ' ') ||
      oauthError.replace(/_/g, ' ')
    return NextResponse.redirect(
      new URL(`/auth/login?error=${encodeURIComponent(message)}`, url.origin),
    )
  }

  const code = url.searchParams.get('code')

  if (code) {
    const supabase = await createServerClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) {
      return NextResponse.redirect(
        new URL(
          `/auth/login?error=${encodeURIComponent(error.message)}`,
          url.origin,
        ),
      )
    }
  }

  return NextResponse.redirect(
    new URL('/auth/login?error=missing%20auth%20code', url.origin),
  )
}
