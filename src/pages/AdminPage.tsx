import { useState } from 'react'
import { signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase'
import { useAuth } from '../lib/useAuth'
import StoriesPanel from '../components/admin/StoriesPanel'
import WeeklyPanel from '../components/admin/WeeklyPanel'
import SubscribersPanel from '../components/admin/SubscribersPanel'

const TABS = [
  { id: 'stories', label: 'Stories' },
  { id: 'weekly', label: 'Weekly issue' },
  { id: 'subscribers', label: 'Subscribers' },
] as const

type TabId = (typeof TABS)[number]['id']

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth()
  const [error, setError] = useState('')
  const [tab, setTab] = useState<TabId>('stories')

  async function signIn() {
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-5 py-24">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-almond" />
      </section>
    )
  }

  // Not signed in
  if (!user) {
    return (
      <section className="mx-auto max-w-md px-5 py-24 text-center md:py-32">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Admin</p>
        <h1 className="mt-4 font-serif text-4xl md:text-5xl">Sign in to continue</h1>
        <p className="mt-4 text-muted">This area is only for the Byte &amp; Brew team.</p>
        <button
          onClick={signIn}
          className="mt-8 rounded-full bg-ink px-6 py-3 font-semibold text-sugar transition hover:bg-terracotta"
        >
          Sign in with Google
        </button>
        {error && <p className="mt-4 text-sm text-terracotta">{error}</p>}
      </section>
    )
  }

  // Signed in, but not an admin
  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-md px-5 py-24 text-center md:py-32">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Admin</p>
        <h1 className="mt-4 font-serif text-4xl md:text-5xl">No access</h1>
        <p className="mt-4 text-muted">
          You&apos;re signed in as <strong>{user.email}</strong>, but this account isn&apos;t an admin.
        </p>
        <button
          onClick={() => signOut(auth)}
          className="mt-8 rounded-full border border-ink px-6 py-3 font-semibold transition hover:bg-ink hover:text-sugar"
        >
          Sign out
        </button>
      </section>
    )
  }

  // Admin dashboard
  return (
    <section className="mx-auto max-w-5xl px-5 py-16 md:py-20">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Admin</p>
          <h1 className="mt-3 font-serif text-4xl md:text-5xl">Dashboard</h1>
          <p className="mt-2 text-sm text-muted">Signed in as {user.email}</p>
        </div>
        <button
          onClick={() => signOut(auth)}
          className="self-start rounded-full border border-line bg-white px-4 py-2 text-sm font-medium transition hover:border-ink sm:self-auto"
        >
          Sign out
        </button>
      </div>

      {/* Tabs */}
      <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === t.id ? 'bg-ink text-sugar' : 'border border-line bg-white hover:border-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'stories' && <StoriesPanel />}
        {tab === 'weekly' && <WeeklyPanel />}
        {tab === 'subscribers' && <SubscribersPanel />}
      </div>
    </section>
  )
}