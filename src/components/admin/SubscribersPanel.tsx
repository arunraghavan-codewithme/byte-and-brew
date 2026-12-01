import { useEffect, useState } from 'react'
import { collection, getDocs, type Timestamp } from 'firebase/firestore'
import { db } from '../../lib/firebase'

type Row = {
  email: string
  source: string
  createdAt: Date | null
  welcomed: boolean
}

export default function SubscribersPanel() {
  const [rows, setRows] = useState<Row[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    getDocs(collection(db, 'subscribers'))
      .then((snapshot) => {
        const list = snapshot.docs.map((d) => {
          const data = d.data()
          return {
            email: String(data.email ?? d.id),
            source: String(data.source ?? 'unknown'),
            createdAt: (data.createdAt as Timestamp | undefined)?.toDate() ?? null,
            welcomed: Boolean(data.welcomedAt),
          }
        })
        // Newest first
        list.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
        setRows(list)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [])

  if (status === 'loading') return <div className="h-64 animate-pulse rounded-3xl bg-almond" />
  if (status === 'error') {
    return (
      <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">
        Couldn&apos;t load subscribers.
      </p>
    )
  }

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const newThisWeek = rows.filter((r) => r.createdAt && r.createdAt.getTime() >= weekAgo).length

  // Count signups per form, e.g. { 'home-hero': 3, 'home-cta': 1 }
  const bySource = rows.reduce<Record<string, number>>((acc, r) => {
    acc[r.source] = (acc[r.source] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-ink p-6 text-sugar">
          <p className="text-xs font-semibold uppercase tracking-widest text-sand">Total subscribers</p>
          <p className="mt-2 font-serif text-5xl">{rows.length}</p>
        </div>
        <div className="rounded-3xl bg-almond p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">New this week</p>
          <p className="mt-2 font-serif text-5xl">{newThisWeek}</p>
        </div>
        <div className="rounded-3xl border border-line bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Signed up from</p>
          <ul className="mt-3 space-y-1 text-sm">
            {Object.entries(bySource).map(([source, count]) => (
              <li key={source} className="flex justify-between">
                <span>{source}</span>
                <span className="font-semibold">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent signups */}
      <div className="rounded-3xl border border-line bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">Latest signups</p>
        <ul className="mt-4 divide-y divide-line">
          {rows.slice(0, 10).map((r) => (
            <li key={r.email} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
              <span className="font-medium">{r.email}</span>
              <span className="text-muted">
                {r.createdAt ? r.createdAt.toLocaleDateString('en-GB') : 'Unknown date'} · {r.source}
                {r.welcomed ? ' · welcomed ✓' : ' · welcome pending'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}