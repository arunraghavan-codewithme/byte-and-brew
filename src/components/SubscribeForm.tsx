import { useState, type FormEvent } from 'react'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'

type Status = 'idle' | 'saving' | 'done' | 'exists' | 'error'

type SubscribeFormProps = {
  source?: string // where on the site they signed up, e.g. 'home-hero'
}

export default function SubscribeForm({ source = 'website' }: SubscribeFormProps) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    setStatus('saving')

    try {
      // The document ID is the email itself, so each email can only be saved once
      await setDoc(doc(db, 'subscribers', cleanEmail), {
        email: cleanEmail,
        createdAt: serverTimestamp(),
        source,
      })
      setStatus('done')
    } catch (err) {
      // Our security rules block saving the same email twice,
      // so "permission-denied" here almost always means "already subscribed"
      const code = (err as { code?: string }).code
      setStatus(code === 'permission-denied' ? 'exists' : 'error')
    }
  }

  if (status === 'done') {
    return (
      <div className="w-full max-w-md" role="status">
        <p className="font-semibold">✓ Thanks! You&apos;re on the list. ☕</p>
        <p className="mt-2 text-sm opacity-75">
          Your welcome email arrives within a few hours. Can&apos;t find it? Check your{' '}
          <strong>Spam</strong> or <strong>Promotions</strong> folder and mark it as{' '}
          <strong>&ldquo;Not spam&rdquo;</strong> so every Sunday issue reaches your inbox.
        </p>
      </div>
    )
  }

  if (status === 'exists') {
    return (
      <div className="w-full max-w-md" role="status">
        <p className="font-semibold">☕ You&apos;re already subscribed. See you on Sunday!</p>
        <p className="mt-2 text-sm opacity-75">
          Not getting our emails? Check your <strong>Spam</strong> or <strong>Promotions</strong>{' '}
          folder.
        </p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={handleSubmit}
        className="flex w-full items-center gap-2 rounded-full border border-line bg-white p-1.5"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'saving'}
          placeholder="Enter your email"
          aria-label="Email address"
          className="min-w-0 flex-1 bg-transparent px-4 py-2 text-ink outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={status === 'saving'}
          className="shrink-0 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-sugar transition hover:bg-terracotta disabled:opacity-60"
        >
          {status === 'saving' ? 'Saving…' : 'Subscribe'}
        </button>
      </form>
      {status === 'error' && (
        <p className="mt-2 text-sm text-terracotta">Something went wrong. Please try again.</p>
      )}
    </div>
  )
}