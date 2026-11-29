import { useState } from 'react'
import { Link } from 'react-router'
import { useIssues } from '../lib/data'
import { TOPICS, type Topic, type Issue } from '../types'
import { formatMonthYear, formatShortDate } from '../lib/format'
import TopicTag from '../components/TopicTag'
import { SearchIcon } from '../components/icons'

type Filter = Topic | 'All'

const covers = ['bg-sand', 'bg-tan', 'bg-almond']

export default function ArchivePage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('All')
  const { items: issues, status } = useIssues()

  // Keep only issues that match the chosen topic AND the search text
  const search = query.trim().toLowerCase()
  const results = issues.filter((issue) => {
    const matchesTopic = filter === 'All' || issue.topics.includes(filter)
    const matchesSearch = search === '' || `${issue.title} ${issue.subtitle}`.toLowerCase().includes(search)
    return matchesTopic && matchesSearch
  })

  // Group issues by month, e.g. { 'November 2026': [issue5, issue4], 'October 2026': [issue1] }
  const groups = results.reduce<Record<string, Issue[]>>((acc, issue) => {
    const month = formatMonthYear(issue.publishedAt)
    if (!acc[month]) acc[month] = []
    acc[month].push(issue)
    return acc
  }, {})

  return (
    <>
      {/* Header + search */}
      <section className="mx-auto max-w-5xl px-5 pt-16 md:pt-24">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">The archive</p>
        <h1 className="mt-4 font-serif text-5xl tracking-tight md:text-6xl">Every issue, all in one place</h1>
        <p className="mt-4 text-lg text-muted">Browse past weekly issues by topic, or search for something specific.</p>

        <div className="mt-8 flex flex-col gap-4">
          <label className="flex w-full max-w-md items-center gap-3 rounded-full border border-line bg-white px-5 py-3 transition focus-within:border-ink">
            <SearchIcon className="h-5 w-5 shrink-0 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search issues"
              aria-label="Search issues"
              className="w-full bg-transparent outline-none placeholder:text-muted"
            />
          </label>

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
      </section>

      {/* Issue list */}
      <section className="mx-auto max-w-5xl px-5 pb-24 pt-6">
        {status === 'loading' ? (
          <div className="mt-12 space-y-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-3xl bg-almond" />
            ))}
          </div>
        ) : status === 'error' ? (
          <p className="mt-12 rounded-3xl border border-dashed border-line p-10 text-center text-muted">
            Couldn&apos;t load the archive. Please refresh the page.
          </p>
        ) : results.length === 0 ? (
          <p className="mt-12 rounded-3xl border border-dashed border-line p-10 text-center text-muted">
            No issues match your search. Try another word or topic ☕
          </p>
        ) : (
          Object.entries(groups).map(([month, monthIssues]) => (
            <div key={month}>
              <div className="flex items-center gap-4 pb-2 pt-12">
                <p className="shrink-0 text-xs font-semibold uppercase tracking-widest text-terracotta">{month}</p>
                <div className="h-px flex-1 bg-line" />
              </div>

              {monthIssues.map((issue) => (
                <Link
                  key={issue.id}
                  to={`/weekly/${issue.id}`}
                  className="group flex flex-col gap-4 border-b border-line py-7 sm:flex-row sm:items-center sm:gap-8"
                >
                  <p className="w-28 shrink-0 text-sm text-muted">{formatShortDate(issue.publishedAt)}</p>
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-2">
                      {issue.topics.map((t) => (
                        <TopicTag key={t} topic={t} />
                      ))}
                    </div>
                    <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug transition group-hover:text-terracotta">
                      Issue #{issue.number}: {issue.title}
                    </h2>
                    <p className="mt-2 text-muted">{issue.subtitle}</p>
                  </div>
                  <div className={`relative hidden h-28 w-44 shrink-0 overflow-hidden rounded-2xl sm:block ${covers[issue.number % covers.length]}`}>
                    <div className="absolute -right-4 top-3 h-20 w-20 rounded-full bg-white/40" />
                    <div className="absolute bottom-4 left-4 h-6 w-16 rounded-md bg-ink/10" />
                    <div className="absolute bottom-4 right-5 h-3 w-3 rounded-full bg-terracotta" />
                  </div>
                </Link>
              ))}
            </div>
          ))
        )}
      </section>
    </>
  )
}