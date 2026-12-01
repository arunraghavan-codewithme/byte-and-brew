import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import type { Issue, IssueSection } from '../../types'
import { formatShortDate } from '../../lib/format'

// Separate button styles, so classes never clash
const base = 'rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-50'
const button = `${base} border border-line bg-white hover:border-ink`
const primaryButton = `${base} bg-ink text-sugar hover:bg-terracotta`
const dangerButton = `${base} border border-line bg-white hover:border-terracotta hover:text-terracotta`
const input = 'w-full rounded-xl border border-line bg-white px-4 py-2 outline-none focus:border-ink'
const fieldLabel = 'mb-1.5 block text-xs font-semibold uppercase tracking-widest text-muted'

// The parts of an issue you can edit
type EditableIssue = {
  title: string
  subtitle: string
  intro: string
  quote: string
  sections: IssueSection[]
  takeaways: string[]
}

function toEditable(issue: Issue): EditableIssue {
  return {
    title: issue.title,
    subtitle: issue.subtitle,
    intro: issue.intro,
    quote: issue.quote ?? '',
    sections: issue.sections.map((s) => ({ ...s })),
    takeaways: [...issue.takeaways],
  }
}

export default function WeeklyPanel() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [form, setForm] = useState<EditableIssue | null>(null)
  const [message, setMessage] = useState('')

  // Live list of the 12 newest issues (including drafts)
  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('number', 'desc'), limit(12))
    return onSnapshot(
      q,
      (snapshot) => {
        setIssues(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Issue))
        setLoading(false)
      },
      (err) => {
        setMessage(`Couldn't load issues: ${err.message}`)
        setLoading(false)
      },
    )
  }, [])

  const selected = issues.find((i) => i.id === selectedId) ?? issues[0]

  async function run(action: () => Promise<void>, success: string) {
    try {
      await action()
      setMessage(success)
    } catch (err) {
      setMessage(`Something went wrong: ${(err as Error).message}`)
    }
  }

  function save() {
    if (!selected || !form) return
    return run(async () => {
      await updateDoc(doc(db, 'issues', selected.id), {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        intro: form.intro.trim(),
        quote: form.quote.trim(),
        sections: form.sections.map((s) => ({ heading: s.heading.trim(), body: s.body.trim() })),
        takeaways: form.takeaways.map((t) => t.trim()).filter(Boolean),
      })
      setForm(null)
    }, '✏️ Issue saved')
  }

  function setStatus(status: 'draft' | 'published') {
    if (!selected) return
    return run(
      () => updateDoc(doc(db, 'issues', selected.id), { status }),
      status === 'published' ? '✅ Published on the website' : '📝 Moved back to draft',
    )
  }

  function remove() {
    if (!selected) return
    if (!window.confirm(`Delete Issue #${selected.number}? This can't be undone.`)) return
    return run(async () => {
      await deleteDoc(doc(db, 'issues', selected.id))
      setSelectedId(null)
      setForm(null)
    }, '🗑️ Issue deleted')
  }

  function updateSection(index: number, field: keyof IssueSection, value: string) {
    if (!form) return
    setForm({
      ...form,
      sections: form.sections.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    })
  }

  function updateTakeaway(index: number, value: string) {
    if (!form) return
    setForm({ ...form, takeaways: form.takeaways.map((t, i) => (i === index ? value : t)) })
  }

  if (loading) return <div className="h-64 animate-pulse rounded-3xl bg-almond" />

  if (!selected) {
    return (
      <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">
        No issues yet. The first one is written on Saturday evening.
      </p>
    )
  }

  const isDraft = selected.status === 'draft'
  const statusLabel = selected.emailSent ? '📬 Emailed' : isDraft ? '📝 Draft' : '✅ Published'

  return (
    <div>
      {/* Pick an issue */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <select
          value={selected.id}
          onChange={(e) => {
            setSelectedId(e.target.value)
            setForm(null)
          }}
          className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold outline-none focus:border-ink"
          aria-label="Choose an issue"
        >
          {issues.map((i) => (
            <option key={i.id} value={i.id}>
              Issue #{i.number} · {i.status === 'draft' ? 'Draft' : 'Published'} · {formatShortDate(i.publishedAt)}
            </option>
          ))}
        </select>
        {message && <p className="text-sm font-medium">{message}</p>}
      </div>

      <div className="mt-6 rounded-3xl border border-line bg-white p-6 md:p-8">
        {/* Status + actions */}
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="rounded-full bg-almond px-3 py-1 text-xs font-semibold">{statusLabel}</span>
            {isDraft && !selected.emailSent && (
              <p className="mt-3 max-w-md text-sm text-muted">
                Hidden from the website. It will be published and emailed automatically on Sunday at 7:30am,
                unless you delete it.
              </p>
            )}
          </div>
          {!form && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setForm(toEditable(selected))} className={button}>
                ✏️ Edit
              </button>
              {!selected.emailSent && isDraft && (
                <button onClick={() => setStatus('published')} className={button}>
                  ✅ Publish now
                </button>
              )}
              {!selected.emailSent && !isDraft && (
                <button onClick={() => setStatus('draft')} className={button}>
                  📝 Back to draft
                </button>
              )}
              {!isDraft && (
                <Link to={`/weekly/${selected.id}`} className={button}>
                  ↗ View on site
                </Link>
              )}
              {!selected.emailSent && (
                <button onClick={remove} className={dangerButton}>
                  🗑️ Delete
                </button>
              )}
            </div>
          )}
        </div>

        {/* Edit mode */}
        {form ? (
          <div className="mt-6 space-y-5">
            <div>
              <label className={fieldLabel}>Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={`${input} font-serif text-xl`}
              />
            </div>
            <div>
              <label className={fieldLabel}>Subtitle</label>
              <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className={input} />
            </div>
            <div>
              <label className={fieldLabel}>Intro</label>
              <textarea
                value={form.intro}
                onChange={(e) => setForm({ ...form, intro: e.target.value })}
                rows={3}
                className={input}
              />
            </div>

            {form.sections.map((section, i) => (
              <div key={i} className="rounded-2xl bg-sugar p-4">
                <label className={fieldLabel}>Section {i + 1}</label>
                <input
                  value={section.heading}
                  onChange={(e) => updateSection(i, 'heading', e.target.value)}
                  className={`${input} font-serif text-lg`}
                  aria-label={`Section ${i + 1} heading`}
                />
                <textarea
                  value={section.body}
                  onChange={(e) => updateSection(i, 'body', e.target.value)}
                  rows={4}
                  className={`${input} mt-2`}
                  aria-label={`Section ${i + 1} text`}
                />
              </div>
            ))}

            <div>
              <label className={fieldLabel}>Quote</label>
              <input value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className={input} />
            </div>

            <div>
              <label className={fieldLabel}>Key takeaways</label>
              <div className="space-y-2">
                {form.takeaways.map((t, i) => (
                  <input
                    key={i}
                    value={t}
                    onChange={(e) => updateTakeaway(i, e.target.value)}
                    className={input}
                    aria-label={`Takeaway ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={save} className={primaryButton}>
                Save changes
              </button>
              <button onClick={() => setForm(null)} className={button}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          /* Read mode */
          <div className="mt-6">
            <h2 className="font-serif text-3xl leading-tight">{selected.title}</h2>
            <p className="mt-2 text-muted">{selected.subtitle}</p>
            <p className="mt-5">{selected.intro}</p>
            {selected.sections.map((s) => (
              <div key={s.heading} className="mt-5">
                <h3 className="font-serif text-xl">{s.heading}</h3>
                <p className="mt-1 text-sm text-ink/90">{s.body}</p>
              </div>
            ))}
            {selected.quote && (
              <p className="mt-5 border-l-[3px] border-terracotta pl-4 font-serif italic">{selected.quote}</p>
            )}
            <ul className="mt-5 list-disc space-y-1 pl-5 text-sm">
              {selected.takeaways.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}