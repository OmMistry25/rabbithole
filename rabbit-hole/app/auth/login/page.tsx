import { LoginForm } from '@/components/auth/LoginForm'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error: errorParam } = await searchParams

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-white">
      <p
        className="mb-12 text-2xl text-white"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        sign in
      </p>
      <LoginForm callbackError={errorParam ?? null} />
    </main>
  )
}
