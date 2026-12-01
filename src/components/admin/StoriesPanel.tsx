import { useEffect, useState } from 'react'
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { TOPICS, type Story, type Topic } from '../../types'
import { timeAgo } from '../../lib/format'
import TopicTag from '../TopicTag'

// Separate button styles, so classes never clash (e.g. bg-white vs bg-ink)
const base = 'rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50'
const button = `${base} border border-line bg-white hover:border-ink`
const primaryButton = `${base} bg-ink text-sugar hover:bg-terracotta`
const dangerButton = `${base} border border-line bg-white hover:border-terracotta hover:text-terracotta`

export default function StoriesPanel() {
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<{ title: string; summary: string; topic: Topic }>({
    title: '',
    summary: '',
    topic: 'AI',
  })

  // onSnapshot = "live" data: this runs again every time a story changes in Firestore
  useEffect(() => {
    const q = query(collection(db, 'stories'), orderBy('publishedAt', 'desc'), limit(40))
    return onSnapshot(
      q,
      (snapshot) => {
        setStories(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Story))
        setLoading(false)
      },
      (err) => {
        setMessage(`Couldn't load stories: ${err.message}`)
        setLoading(false)
      },
    )
  }, [])

  // Runs a database change and shows a success or error message
  async function run(action: () => Promise<void>, success: string) {
    try {
      await action()
      setMessage(success)
    } catch (err) {
      setMessage(`Something went wrong: ${(err as Error).message}`)
    }
  }

  function pin(story: Story) {
    return run(async () => {
      const batch = writeBatch(db)
      stories
        .filter((s) => s.isTopStory && s.id !== story.id)
        .forEach((s) => batch.update(doc(db, 'stories', s.id), { isTopStory: false }))
      // Importance 11 is above the robot's maximum (10),
      // so the robot keeps your pick as the top story for the next 24 hours
      batch.update(doc(db, 'stories', story.id), { isTopStory: true, importance: 11, hidden: false })
      await batch.commit()
    }, '⭐ Pinned as the top story')
  }

  function toggleHidden(story: Story) {
    return run(
      () =>
        updateDoc(
          doc(db, 'stories', story.id),
          // Hidden stories also get importance 0, so the robot never picks them as top story
          story.hidden ? { hidden: false } : { hidden: true, isTopStory: false, importance: 0 },
        ),
      story.hidden ? '👀 Story is visible again' : '🙈 Story hidden from the site',
    )
  }

  function remove(story: Story) {
    if (!window.confirm(`Delete "${story.title}"? This can't be undone.`)) return
    return run(() => deleteDoc(doc(db, 'stories', story.id)), '🗑️ Story deleted')
  }

  function startEdit(story: Story) {
    setEditingId(story.id)
    setDraft({ title: story.title, summary: story.summary, topic: story.topic })
  }

  function saveEdit(id: string) {
    return run(async () => {
      await updateDoc(doc(db, 'stories', id), {
        title: draft.title.trim(),
        summary: draft.summary.trim(),
        topic: draft.topic,
      })
      setEditingId(null)
    }, '✏️ Story updated')
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-almond" />
  }

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">The 40 newest stories. Changes go live instantly.</p>
        {message && <p className="text-sm font-medium">{message}</p>}
      </div>

      <ul className="mt-6 space-y-4">
        {stories.map((story) => (
          <li
            key={story.id}
            className={`rounded-3xl border bg-white p-5 md:p-6 ${
              story.hidden ? 'border-dashed border-line opacity-60' : 'border-line'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <TopicTag topic={story.topic} />
              <span>{story.source}</span>
              <span>·</span>
              <span>{timeAgo(story.publishedAt)}</span>
              {story.isTopStory && (
                <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-sugar">⭐ Top story</span>
              )}
              {story.hidden && (
                <span className="rounded-full bg-almond px-2.5 py-0.5 text-xs font-semibold">🙈 Hidden</span>
              )}
            </div>

            {editingId === story.id ? (
              <div className="mt-4 space-y-3">
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2 font-serif text-lg outline-none focus:border-ink"
                  aria-label="Title"
                />
                <textarea
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  rows={3}
                  className="w-full rounded-xl border border-line px-4 py-2 outline-none focus:border-ink"
                  aria-label="Summary"
                />
                <select
                  value={draft.topic}
                  onChange={(e) => setDraft({ ...draft, topic: e.target.value as Topic })}
                  className="rounded-xl border border-line bg-white px-4 py-2 outline-none focus:border-ink"
                  aria-label="Topic"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button onClick={() => saveEdit(story.id)} className={primaryButton}>
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} className={button}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h3 className="mt-3 font-serif text-xl font-semibold leading-snug">{story.title}</h3>
                <p className="mt-2 text-sm text-muted">{story.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {!story.isTopStory && !story.hidden && (
                    <button onClick={() => pin(story)} className={button}>
                      ⭐ Pin as top
                    </button>
                  )}
                  <button onClick={() => toggleHidden(story)} className={button}>
                    {story.hidden ? '👀 Unhide' : '🙈 Hide'}
                  </button>
                  <button onClick={() => startEdit(story)} className={button}>
                    ✏️ Edit
                  </button>
                  <a href={story.url} target="_blank" rel="noreferrer" className={button}>
                    ↗ Original
                  </a>
                  <button onClick={() => remove(story)} className={dangerButton}>
                    🗑️ Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}