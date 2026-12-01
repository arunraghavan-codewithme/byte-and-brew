import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'

type AskSource = { title: string; url: string; source: string }

type Exchange = {
  id: number
  question: string
  answer?: string
  sources?: AskSource[]
  error?: string
}

const API_URL = import.meta.env.VITE_ASK_API_URL as string | undefined
const MAX_LENGTH = 300

const SUGGESTIONS = [
  'What happened with AI this week?',
  "What's new with Nvidia and chips?",
  'Any big startup funding news?',
  'What are governments doing about AI?',
]

export default function AskPage() {
  const [input, setInput] = useState('')
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (exchanges.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [exchanges, loading])

  function update(id: number, patch: Partial<Exchange>) {
    setExchanges((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }

  async function ask(text: string) {
    const question = text.trim()
    if (question.length < 3 || loading) return

    const id = Date.now()
    setExchanges((prev) => [...prev, { id, question }])
    setInput('')

    if (!API_URL) {
      update(id, { error: 'Ask the Brew is not set up yet (missing API address).' })
      return
    }

    setLoading(true)
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        answer?: string
        sources?: AskSource[]
        error?: string
      }

      if (res.ok && data.answer) {
        update(id, { answer: data.answer, sources: data.sources ?? [] })
      } else {
        update(id, { error: data.error ?? 'Something went wrong. Please try again.' })
      }
    } catch {
      update(id, { error: "Couldn't reach the Brew. Check your connection and try again." })
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void ask(input)
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
      {/* Header */}
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
        Ask the Brew
      </p>
      <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">
        Ask anything about <em className="text-terracotta">this week's</em> tech news
      </h1>
      <p className="mt-4 text-muted">
        Answers come only from stories Byte &amp; Brew has covered in the last 14 days, with links
        to the original sources. If we haven't covered it, the Brew will tell you.
      </p>

      {/* Suggestions (only before the first question) */}
      {exchanges.length === 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void ask(s)}
              disabled={loading}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm text-ink transition hover:border-tan hover:bg-almond disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Conversation */}
      <div className="mt-10 space-y-8">
        {exchanges.map((ex) => (
          <div key={ex.id} className="space-y-3">
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-ink px-4 py-3 text-sugar">
                {ex.question}
              </p>
            </div>

            <div className="rounded-2xl rounded-bl-sm border border-line bg-white p-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-terracotta">
                ☕ The Brew
              </p>

              {!ex.answer && !ex.error && (
                <p className="animate-pulse text-muted">Brewing your answer…</p>
              )}

              {ex.error && <p className="text-terracotta">{ex.error}</p>}

              {ex.answer && (
                <>
                  <p className="leading-relaxed text-ink">{ex.answer}</p>

                  {ex.sources && ex.sources.length > 0 && (
                    <div className="mt-4 border-t border-line pt-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                        Sources
                      </p>
                      <ul className="space-y-1.5">
                        {ex.sources.map((s) => (
                          <li key={s.url}>
                            <a
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-ink underline decoration-sand underline-offset-4 hover:decoration-terracotta"
                            >
                              ↗ {s.title}
                            </a>
                            <span className="ml-1 text-sm text-muted">({s.source})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Question box */}
      <form onSubmit={handleSubmit} className="mt-10">
        <div className="flex gap-2 rounded-2xl border border-line bg-white p-2 focus-within:border-tan">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, MAX_LENGTH))}
            placeholder="e.g. What did Google announce this week?"
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-ink outline-none placeholder:text-muted"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || input.trim().length < 3}
            className="rounded-xl bg-ink px-5 py-2 font-medium text-sugar transition hover:bg-terracotta disabled:opacity-40"
          >
            {loading ? 'Brewing…' : 'Ask'}
          </button>
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>10 questions per day · AI can make mistakes, check the sources.</span>
          <span>
            {input.length}/{MAX_LENGTH}
          </span>
        </div>
      </form>

      <p className="mt-10 text-sm text-muted">
        Want the full story?{' '}
        <Link to="/" className="text-ink underline decoration-sand underline-offset-4">
          Read today's news
        </Link>{' '}
        or{' '}
        <Link to="/weekly" className="text-ink underline decoration-sand underline-offset-4">
          the latest Weekly
        </Link>
        .
      </p>
    </div>
  )
}