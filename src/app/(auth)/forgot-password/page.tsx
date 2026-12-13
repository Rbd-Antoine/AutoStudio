'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Mail, ArrowRight, Loader2, CheckCircle } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [done,    setDone]    = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setError(d.error ?? 'Une erreur est survenue. Veuillez réessayer.')
        return
      }
      setDone(true)
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="text-center">
        <CheckCircle className="w-12 h-12 text-accent-500 mx-auto mb-4" strokeWidth={1.5} />
        <h1 className="font-display mb-2 text-[2rem] font-extrabold leading-tight text-ink">Email envoyé !</h1>
        <p className="text-[#4A4F57] text-[15px] leading-relaxed mb-6">
          Si un compte existe pour <strong>{email}</strong>, vous recevrez un lien dans quelques minutes.
        </p>
        <p className="text-sm text-charcoal/40">Vérifiez aussi vos spams.</p>
        <Link href="/signin" className="mt-8 inline-flex items-center gap-1.5 text-sm text-accent-600 hover:text-accent-700 font-medium">
          ← Retour à la connexion
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="auth-title font-display">
          Réinitialiser<br />votre mot de passe.
        </h1>
        <p className="mt-2 text-[#4A4F57]">
          Entrez votre email et nous vous enverrons un lien de réinitialisation.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className="auth-label">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9099]" aria-hidden="true" strokeWidth={1.75} />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="vous@exemple.fr"
              className="auth-input"
            />
          </div>
        </div>

        {error && <p className="text-sm text-rose-500">{error}</p>}

        <button
          type="submit"
          disabled={loading || !email}
          className="btn btn-primary btn-lg mt-1 w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
            : <><span>Envoyer le lien</span><ArrowRight className="w-4 h-4" strokeWidth={2.5} /></>
          }
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link href="/signin" className="hit-area relative text-sm text-charcoal/40 hover:text-accent-600 transition-colors">
          ← Retour à la connexion
        </Link>
      </div>
    </div>
  )
}
