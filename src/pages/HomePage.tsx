import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useStories } from '../lib/data'
import { TOPICS, type Topic } from '../types'
import { formatLongDate } from '../lib/format'
import TopStory from '../components/TopStory'
import StoryCard from '../components/StoryCard'
import SubscribeForm from '../components/SubscribeForm'

type Filter = Topic | 'All'

export default function HomePage() {
  const [filter, setFilter] = useState<Filter>('All')
  const { hash } = useLocation()
  const { items: stories, status } = useStories()

  // When someone clicks "Subscribe" in the header, scroll down to the subscribe box
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  const topStory = stories.find((s) => s.isTopStory) ?? stories[0]
  const otherStories = topStory ? stories.filter((s) => s.id !== topStory.id) : []
  const visibleStories = filter === 'All' ? otherStories : otherStories.filter((s) => s.topic === filter)

  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:px-10 lg:grid-cols-[1fr_460px] lg:py-24">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-terracotta">
            <span className="h-2 w-2 rounded-full bg-terracotta" />
            {formatLongDate()}
          </p>
          <h1 className="mt-5 font-serif text-5xl leading-[1.05] tracking-tight md:text-7xl">Today&apos;s Brew</h1>
          <p className="mt-6 max-w-xl text-lg text-muted md:text-xl">
            The tech &amp; AI stories that matter today, summarised by AI so you can catch up before your coffee gets cold.
          </p>
          <div className="mt-8">
            <SubscribeForm source="home-hero" />
          </div>
          <p className="mt-4 text-sm text-muted">Free weekly issue · Unsubscribe anytime</p>
        </div>

        {status === 'loading' && <div className="h-[460px] animate-pulse rounded-[28px] bg-almond" />}
        {status === 'error' && (
          <div className="rounded-[28px] border border-dashed border-line p-10 text-center text-muted">
            Couldn&apos;t load today&apos;s stories. Please refresh the page.
          </div>
        )}
        {status === 'ready' && topStory && <TopStory story={topStory} />}
        {status === 'ready' && !topStory && (
          <div className="rounded-[28px] border border-dashed border-line p-10 text-center text-muted">
            The first brew is on its way. Check back tomorrow morning ☕
          </div>
        )}
      </section>

      {/* Latest stories */}
      <section className="mx-auto max-w-7xl px-5 pb-20 md:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Latest stories</p>
            <h2 className="mt-3 font-serif text-4xl">Fresh from the pot</h2>
          </div>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
            {(['All', ...TOPICS] as Filter[]).map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === t ? 'bg-ink text-sugar' : 'border border-line bg-white hover:border-ink'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {status === 'loading' ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl bg-almond" />
            ))}
          </div>
        ) : visibleStories.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleStories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-3xl border border-dashed border-line p-10 text-center text-muted">
            No {filter === 'All' ? '' : `${filter} `}stories yet today. Check back tomorrow ☕
          </p>
        )}
      </section>

      {/* Weekly + Ask the Brew */}
      <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-20 md:grid-cols-2 md:px-10">
        <Link to="/weekly" className="group rounded-[28px] bg-almond p-8 md:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Every Sunday</p>
          <h3 className="mt-3 font-serif text-3xl md:text-4xl">The Weekly Brew</h3>
          <p className="mt-3 max-w-md text-muted">
            The week&apos;s biggest tech &amp; AI stories, written up by AI into one calm, five-minute read.
          </p>
          <span className="mt-6 inline-block font-semibold group-hover:underline">Read this week&apos;s issue →</span>
        </Link>

        <Link to="/ask" className="group rounded-[28px] bg-ink p-8 text-sugar md:p-10">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-sand">
            <span className="h-2 w-2 rounded-full bg-sand" />
            Ask the Brew · New
          </p>
          <h3 className="mt-3 font-serif text-3xl md:text-4xl">Got a question about the news?</h3>
          <p className="mt-3 max-w-md text-sugar/70">
            Ask anything, like &ldquo;What happened with chips this week?&rdquo;, and get an answer built only from Byte &amp; Brew stories, with sources.
          </p>
          <span className="mt-6 inline-block font-semibold group-hover:underline">Ask the Brew →</span>
        </Link>
      </section>

      {/* Subscribe */}
      <section id="subscribe" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-24 md:px-10">
        <div className="flex flex-col items-center rounded-[36px] bg-ink px-6 py-16 text-center text-sugar md:px-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-widest text-sand">Never miss a brew</p>
          <h2 className="mt-4 max-w-2xl font-serif text-4xl md:text-6xl">Get the weekly issue in your inbox.</h2>
          <p className="mt-4 max-w-lg text-sugar/75 md:text-lg">Free forever. One email every Sunday. Unsubscribe in one click.</p>
          <div className="mt-8 flex w-full justify-center">
            <SubscribeForm source="home-cta" />
          </div>
        </div>
      </section>
    </>
  )
}