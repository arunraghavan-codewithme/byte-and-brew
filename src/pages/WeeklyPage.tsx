import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useIssues } from '../lib/data'
import { formatLongDate } from '../lib/format'
import TopicTag from '../components/TopicTag'
import IssueCard from '../components/IssueCard'
import SubscribeForm from '../components/SubscribeForm'
import { CupIcon } from '../components/icons'

export default function WeeklyPage() {
  const { id } = useParams()
  const [copied, setCopied] = useState(false)
  const { items: issues, status } = useIssues()

  // While loading, show grey placeholder shapes ("skeleton")
  if (status === 'loading') {
    return (
      <section className="mx-auto max-w-3xl animate-pulse px-5 py-24">
        <div className="h-4 w-32 rounded bg-almond" />
        <div className="mt-6 h-14 w-full rounded-xl bg-almond" />
        <div className="mt-4 h-14 w-2/3 rounded-xl bg-almond" />
        <div className="mt-10 h-72 w-full rounded-[28px] bg-almond" />
      </section>
    )
  }

  // /weekly shows the latest issue, /weekly/issue-3 shows that issue
  const issue = id ? issues.find((i) => i.id === id) : issues[0]

  if (status === 'error' || !issue) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-32">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          {status === 'error' ? 'Error' : '404'}
        </p>
        <h1 className="mt-4 font-serif text-5xl">
          {status === 'error' ? "Couldn't load this issue" : 'Issue not found'}
        </h1>
        <Link to="/archive" className="mt-8 inline-block font-semibold text-terracotta hover:underline">
          ← Browse the archive
        </Link>
      </section>
    )
  }

  const moreIssues = issues.filter((i) => i.id !== issue.id).slice(0, 3)

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <article>
      {/* Issue header */}
      <header className="mx-auto max-w-3xl px-5 pt-16 md:pt-24">
        <p className="text-sm text-muted">
          <Link to="/archive" className="hover:text-terracotta">Archive</Link> / Issue #{issue.number}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {issue.topics.map((t) => (
            <TopicTag key={t} topic={t} />
          ))}
        </div>
        <h1 className="mt-5 font-serif text-4xl leading-tight tracking-tight md:text-6xl">{issue.title}</h1>
        <p className="mt-5 text-lg text-muted md:text-xl">{issue.subtitle}</p>

        <div className="mt-8 flex flex-col gap-4 border-y border-line py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <CupIcon className="h-11 w-11" />
            <div>
              <p className="text-sm font-semibold">Written by Brew AI</p>
              <p className="text-sm text-muted">
                {formatLongDate(new Date(issue.publishedAt))} · {issue.readMinutes} min read
              </p>
            </div>
          </div>
          <button
            onClick={copyLink}
            className="self-start rounded-full border border-line bg-white px-4 py-2 text-sm font-medium transition hover:border-ink sm:self-auto"
          >
            {copied ? '✓ Link copied' : 'Copy link'}
          </button>
        </div>
      </header>

      {/* Cover */}
      <div className="mx-auto mt-10 max-w-5xl px-5">
        <div className="relative h-56 overflow-hidden rounded-[28px] bg-tan md:h-96">
          <div className="absolute right-[12%] top-[12%] h-[75%] aspect-square rounded-full bg-sugar/45" />
          <div className="absolute right-[18%] top-[24%] h-[50%] aspect-square rounded-full border-2 border-ink/20" />
          <div className="absolute left-[8%] top-[22%] space-y-4">
            <div className="h-1 w-40 rounded bg-ink/25 md:w-72" />
            <div className="h-1 w-32 rounded bg-ink/20 md:w-56" />
            <div className="h-1 w-36 rounded bg-ink/15 md:w-64" />
          </div>
          <div className="absolute bottom-[12%] left-[8%] h-[22%] w-[30%] rounded-2xl bg-ink/10" />
          <div className="absolute bottom-[14%] right-[10%] h-8 w-8 rounded-full bg-terracotta md:h-11 md:w-11" />
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto max-w-2xl space-y-8 px-5 py-14 text-lg leading-relaxed md:py-20">
        <p>{issue.intro}</p>

        {issue.sections.map((section, i) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="pt-4 font-serif text-3xl leading-tight">{section.heading}</h2>
            <p className="text-ink/90">{section.body}</p>
            {i === 0 && issue.quote && (
              <blockquote className="border-l-[3px] border-terracotta py-1 pl-6 font-serif text-2xl italic leading-snug">
                {issue.quote}
              </blockquote>
            )}
          </section>
        ))}

        <div className="rounded-3xl bg-almond p-7 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Key takeaways</p>
          <ul className="mt-4 space-y-3 text-base">
            {issue.takeaways.map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-terracotta" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Links to the original articles */}
        {issue.sources && issue.sources.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Stories in this issue</p>
            <ul className="mt-4 divide-y divide-line border-y border-line text-base">
              {issue.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start justify-between gap-4 py-4"
                  >
                    <span>
                      <span className="font-medium transition group-hover:text-terracotta">{s.title}</span>
                      <span className="mt-1 block text-sm text-muted">{s.source}</span>
                    </span>
                    <span className="shrink-0 text-terracotta">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-3xl border border-line bg-white p-7 md:p-9">
          <h3 className="font-serif text-2xl font-semibold">Enjoying the Brew?</h3>
          <p className="mt-2 text-base text-muted">Get next Sunday&apos;s issue straight to your inbox. Free, no spam.</p>
          <div className="mt-5">
            <SubscribeForm source="weekly-issue" />
          </div>
        </div>

        <p className="font-serif text-xl italic text-muted">See you next Sunday. — The Byte &amp; Brew team ☕</p>
      </div>

      {/* More issues */}
      {moreIssues.length > 0 && (
        <section className="bg-almond">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">More issues</p>
                <h2 className="mt-3 font-serif text-4xl">Keep reading</h2>
              </div>
              <Link
                to="/archive"
                className="shrink-0 rounded-full border border-ink px-5 py-2.5 text-sm font-semibold transition hover:bg-ink hover:text-sugar"
              >
                View archive
              </Link>
            </div>
            <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {moreIssues.map((item, index) => (
                <IssueCard key={item.id} issue={item} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}