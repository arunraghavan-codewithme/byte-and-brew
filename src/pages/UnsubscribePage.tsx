import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'

type Status = 'idle' | 'saving' | 'done' | 'error'

export default function UnsubscribePage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const isValidToken = /^[a-f0-9]{32}$/.test(token)
  const [status, setStatus] = useState<Status>('idle')

  // We ask for a click (instead of unsubscribing as soon as the page opens)
  // because some email apps automatically open links to scan them for viruses
  async function unsubscribe() {
    setStatus('saving')
    try {
      await setDoc(doc(db, 'unsubscribes', token), { createdAt: serverTimestamp() })
      setStatus('done')
    } catch (err) {
      // If they click twice, the request already exists, so they're still unsubscribed
      const code = (err as { code?: string }).code
      setStatus(code === 'permission-denied' ? 'done' : 'error')
    }
  }

  return (
    <section className="mx-auto max-w-xl px-5 py-24 text-center md:py-32">
      <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Unsubscribe</p>

      {!isValidToken && (
        <>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl">This link doesn&apos;t look right</h1>
          <p className="mt-4 text-lg text-muted">
            Please use the unsubscribe link at the bottom of any Byte &amp; Brew email.
          </p>
        </>
      )}

      {isValidToken && status !== 'done' && (
        <>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl">Leaving so soon?</h1>
          <p className="mt-4 text-lg text-muted">
            Click below and you won&apos;t receive any more Byte &amp; Brew emails.
          </p>
          <button
            onClick={unsubscribe}
            disabled={status === 'saving'}
            className="mt-8 rounded-full bg-ink px-6 py-3 font-semibold text-sugar transition hover:bg-terracotta disabled:opacity-60"
          >
            {status === 'saving' ? 'Unsubscribing…' : 'Unsubscribe me'}
          </button>
          {status === 'error' && (
            <p className="mt-4 text-sm text-terracotta">Something went wrong. Please try again.</p>
          )}
        </>
      )}

      {status === 'done' && (
        <>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl">You&apos;re unsubscribed</h1>
          <p className="mt-4 text-lg text-muted">
            Sorry to see you go. You won&apos;t receive any more emails. You can still read the news on the website anytime ☕
          </p>
        </>
      )}

      <div className="mt-10">
        <Link to="/" className="font-semibold text-terracotta hover:underline">
          ← Back to Today&apos;s Brew
        </Link>
      </div>
    </section>
  )
}