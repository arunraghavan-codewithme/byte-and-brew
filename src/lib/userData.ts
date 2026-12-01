import { createContext, useContext } from 'react'
import type { User } from 'firebase/auth'
import type { Story, Topic } from '../types'

// A copy of a story the reader saved (kept even after the original is cleaned up)
export type SavedStory = {
  id: string
  title: string
  summary: string
  topic: Topic
  source: string
  url: string
  publishedAt: string
}

export type UserData = {
  user: User | null
  isAdmin: boolean
  loading: boolean
  topics: Topic[]
  saved: SavedStory[]
  isSaved: (storyId: string) => boolean
  toggleSave: (story: Story | SavedStory) => Promise<void>
  toggleTopic: (topic: Topic) => Promise<void>
}

export const UserDataContext = createContext<UserData | null>(null)

export function useUserData(): UserData {
  const value = useContext(UserDataContext)
  if (!value) throw new Error('useUserData must be used inside <UserDataProvider>')
  return value
}