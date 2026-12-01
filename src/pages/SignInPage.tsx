import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { signInWithPopup } from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase'
import { useUserData } from '../lib/userData'

const PERKS = [
  { icon: '⭐', title: 'Save stories', text: 'Keep the stories you want to read later, even after they leave the homepage.' },
  { icon: '🏷️', title: 'Follow topics', text: 'Pick the topics you care about, like AI or Chips.' },
  { icon: '☕', title: 'My Brew', text: 'Your own page with fresh picks from the topics you follow.' },
]

export default function SignInPage() {
  const { user, loading } = useUserData()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (loading) {
    return <div className="mx-auto my-24 h-80 max-w-md animate-pulse rounded-[28px] bg-almond" />
  }

  // Already signed in? Go straight to My Brew
  if (user) return <Navigate to="/me" replace />

  async function handleSignIn() {
    setBusy(true)
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      const code = (err as { code?: string }).code
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError('Sign in failed. Please try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Your Brew</p>
        <h1 className="mt-4 font-serif text-5xl leading-[1.05] md:text-6xl">
          Make Byte &amp; Brew <em className="text-terracotta">yours</em>
        </h1>
        <ul className="mt-8 space-y-5">
          {PERKS.map((p) => (
            <li key={p.title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-almond text-lg">
                {p.icon}
              </span>
              <div>
                <p className="font-semibold">{p.title}</p>
                <p className="text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-[28px] border border-line bg-white p-8 text-center md:p-10">
        <h2 className="font-serif text-3xl">Sign in</h2>
        <p className="mt-2 text-muted">Free, and it takes one click.</p>

        <button
          onClick={handleSignIn}
          disabled={busy}
          className="mt-8 flex w-full items-center justify-center gap-3 rounded-full border border-line bg-white px-6 py-3 font-semibold transition hover:border-ink disabled:opacity-50"
        >
          <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
          </svg>
          {busy ? 'Signing in…' : 'Continue with Google'}
        </button>

        {error && <p className="mt-4 text-sm text-terracotta">{error}</p>}

        <p className="mt-6 text-xs text-muted">
          We only use your name, email and photo to make your account. No spam, ever.
        </p>
        <p className="mt-6 text-sm">
          <Link to="/" className="underline decoration-sand underline-offset-4">
            ← Back to today&apos;s news
          </Link>
        </p>
      </div>
    </div>
  )
}