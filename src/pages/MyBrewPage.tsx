import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { signOut } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { useUserData } from '../lib/userData'
import { useStories } from '../lib/data'
import { TOPICS, type Topic } from '../types'
import StoryCard from '../components/StoryCard'

const MAX_PICKS = 9

export default function MyBrewPage() {
  const { user, loading, topics, saved, toggleTopic } = useUserData()
  const { items: stories, status } = useStories()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  if (loading) {
    return <div className="mx-auto my-16 h-96 max-w-7xl animate-pulse rounded-[28px] bg-almond px-5" />
  }
  if (!user) return <Navigate to="/signin" replace />

  const firstName = user.displayName?.split(' ')[0] ?? 'there'

  // Picks = stories from followed topics, most important (then newest) first
  const picks = stories
    .filter((s) => topics.includes(s.topic))
    .sort(
      (a, b) =>
        (b.importance ?? 0) - (a.importance ?? 0) || b.publishedAt.localeCompare(a.publishedAt),
    )
    .slice(0, MAX_PICKS)

  async function handleTopic(topic: Topic) {
    setError('')
    try {
      await toggleTopic(topic)
    } catch (err) {
      console.error(err)
      setError('Could not update your topics. Please try again.')
    }
  }

  async function handleSignOut() {
    navigate('/')
    await signOut(auth)
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
      {/* Greeting */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">My Brew</p>
          <h1 className="mt-3 font-serif text-5xl leading-tight md:text-6xl">
            Hey {firstName}, <em className="text-terracotta">your</em> cup is ready
          </h1>
          <p className="mt-3 text-muted">{user.email}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="self-start rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold transition hover:border-ink md:self-auto"
        >
          Sign out
        </button>
      </div>

      {/* Followed topics */}
      <section className="mt-12 rounded-[28px] bg-almond p-6 md:p-8">
        <h2 className="font-serif text-2xl">Topics you follow</h2>
        <p className="mt-1 text-muted">Tap to follow or unfollow. Your picks update instantly.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {TOPICS.map((t) => {
            const on = topics.includes(t)
            return (
              <button
                key={t}
                onClick={() => void handleTopic(t)}
                aria-pressed={on}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  on ? 'bg-ink text-sugar' : 'border border-line bg-white hover:border-ink'
                }`}
              >
                {on ? '✓ ' : '+ '}
                {t}
              </button>
            )
          })}
        </div>
        {error && <p className="mt-3 text-sm text-terracotta">{error}</p>}
      </section>

      {/* Picks */}
      <section className="mt-14">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Picked for you</p>
        <h2 className="mt-3 font-serif text-4xl">Your fresh brew</h2>

        {topics.length === 0 ? (
          <p className="mt-8 rounded-3xl border border-dashed border-line p-10 text-center text-muted">
            Follow a topic above and your picks will appear here ☕
          </p>
        ) : status === 'loading' ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl bg-almond" />
            ))}
          </div>
        ) : picks.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {picks.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-3xl border border-dashed border-line p-10 text-center text-muted">
            No new stories in your topics right now. Check back after the next brew.
          </p>
        )}
      </section>

      {/* Saved */}
      <section className="mt-16">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Saved for later</p>
        <h2 className="mt-3 font-serif text-4xl">
          Your saved stories <span className="text-muted">({saved.length})</span>
        </h2>

        {saved.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-3xl border border-dashed border-line p-10 text-center text-muted">
            Tap the bookmark on any story to save it here.{' '}
            <Link to="/" className="text-ink underline decoration-sand underline-offset-4">
              Browse today&apos;s news
            </Link>
          </p>
        )}
      </section>
    </div>
  )
}