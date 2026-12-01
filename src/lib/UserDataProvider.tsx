import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db } from './firebase'
import { useAuth } from './useAuth'
import { UserDataContext, type SavedStory, type UserData } from './userData'
import type { Story, Topic } from '../types'

// We remember WHICH user the data belongs to, so data never leaks between accounts
type Loaded<T> = { uid: string; value: T }

const NO_TOPICS: Topic[] = []
const NO_SAVED: SavedStory[] = []

export default function UserDataProvider({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading } = useAuth()
  const uid = user?.uid ?? null

  const [topicsState, setTopicsState] = useState<Loaded<Topic[]> | null>(null)
  const [savedState, setSavedState] = useState<Loaded<SavedStory[]> | null>(null)

  // Live: followed topics
  useEffect(() => {
    if (!uid) return
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) => setTopicsState({ uid, value: (snap.get('topics') as Topic[] | undefined) ?? [] }),
      (err) => console.error('Could not load followed topics', err),
    )
  }, [uid])

  // Live: saved stories, newest first
  useEffect(() => {
    if (!uid) return
    const q = query(collection(db, 'users', uid, 'saved'), orderBy('savedAt', 'desc'))
    return onSnapshot(
      q,
      (snap) =>
        setSavedState({
          uid,
          value: snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedStory, 'id'>) })),
        }),
      (err) => console.error('Could not load saved stories', err),
    )
  }, [uid])

  const topics = topicsState && topicsState.uid === uid ? topicsState.value : NO_TOPICS
  const saved = savedState && savedState.uid === uid ? savedState.value : NO_SAVED
  const savedIds = useMemo(() => new Set(saved.map((s) => s.id)), [saved])

  const toggleSave = useCallback(
    async (story: Story | SavedStory) => {
      if (!uid) throw new Error('Please sign in to save stories')
      const ref = doc(db, 'users', uid, 'saved', story.id)
      if (savedIds.has(story.id)) {
        await deleteDoc(ref)
      } else {
        await setDoc(ref, {
          title: story.title,
          summary: story.summary,
          topic: story.topic,
          source: story.source,
          url: story.url,
          publishedAt: story.publishedAt,
          savedAt: serverTimestamp(),
        })
      }
    },
    [uid, savedIds],
  )

  const toggleTopic = useCallback(
    async (topic: Topic) => {
      if (!uid) throw new Error('Please sign in to follow topics')
      const next = topics.includes(topic) ? topics.filter((t) => t !== topic) : [...topics, topic]
      await setDoc(doc(db, 'users', uid), { topics: next, updatedAt: serverTimestamp() })
    },
    [uid, topics],
  )

  const value = useMemo<UserData>(
    () => ({
      user,
      isAdmin,
      loading,
      topics,
      saved,
      isSaved: (id: string) => savedIds.has(id),
      toggleSave,
      toggleTopic,
    }),
    [user, isAdmin, loading, topics, saved, savedIds, toggleSave, toggleTopic],
  )

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}