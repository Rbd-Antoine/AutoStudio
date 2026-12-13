'use client'

import { Suspense, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Mail, Loader2, KeyRound } from 'lucide-react'
import { signIn } from 'next-auth/react'
import { GoogleSignInSection } from '@/components/auth/GoogleSignIn'

// Where to go after signing in: the page the middleware sent the visitor away from
// (?callbackUrl=/app/...), only when it is a path of this site, else the dashboard.
function safeCallback(raw: string | null): string {
  if (raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/\\')) return raw
  return '/app'
}

function SignInForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeCallback(params.get('callbackUrl'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    setError(null)

    const result = await signIn('credentials', { email, password, redirect: false })

    if (result?.error) {
      setError('Email ou mot de passe incorrect. Vérifiez-les, ou réinitialisez votre mot de passe.')
      setLoading(false)
      return
    }

    router.push(next)
    router.refresh()
  }

  return (
    <div>
      <h1 className="auth-title font-display">Se connecter</h1>
      <p className="mt-2 text-[#4A4F57]">
        Pas encore de compte ?{' '}
        <Link href="/signup" className="font-semibold text-[#7A4505] underline underline-offset-4">Créer un compte gratuit</Link>
      </p>

      <div className="mt-8">
        <GoogleSignInSection label="Continuer avec Google" callbackUrl={next} />
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="email" className="auth-label">Email</label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9099]" strokeWidth={1.75} aria-hidden="true" />
            <input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@garage.fr" className="auth-input" />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="password" className="auth-label">Mot de passe</label>
            <Link href="/forgot-password" className="text-sm text-[#5B616B] underline-offset-4 hover:text-ink hover:underline">Mot de passe oublié ?</Link>
          </div>
          <div className="relative mt-1.5">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9099]" strokeWidth={1.75} aria-hidden="true" />
            <input id="password" type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="auth-input" />
          </div>
        </div>

        {error && <p role="alert" className="rounded-lg border border-[#E9B7B0] bg-[#FDF1EF] px-4 py-3 text-sm text-[#8A2A1C]">{error}</p>}

        <button type="submit" disabled={loading} className="btn btn-primary btn-lg mt-1 w-full disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" /> Connexion…</> : 'Se connecter'}
        </button>
      </form>
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  )
}
