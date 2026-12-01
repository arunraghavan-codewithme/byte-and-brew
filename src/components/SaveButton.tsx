import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { Story } from '../types'
import { useUserData, type SavedStory } from '../lib/userData'

type Props = { story: Story | SavedStory; className?: string }

export default function SaveButton({ story, className = '' }: Props) {
  const { user, isSaved, toggleSave } = useUserData()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const saved = isSaved(story.id)

  async function handleClick() {
    // Not signed in? Send them to sign in first
    if (!user) {
      navigate('/signin')
      return
    }
    setBusy(true)
    try {
      await toggleSave(story)
    } catch (err) {
      console.error('Could not save story', err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved stories' : 'Save story'}
      title={saved ? 'Saved, click to remove' : 'Save for later'}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition disabled:opacity-50 ${
        saved
          ? 'border-terracotta bg-terracotta text-sugar'
          : 'border-line bg-white text-ink hover:border-terracotta hover:text-terracotta'
      } ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
      </svg>
    </button>
  )
}