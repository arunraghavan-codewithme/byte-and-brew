import { useEffect, useState } from 'react'
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore'
import { db } from './firebase'
import type { Issue, Story } from '../types'

export type LoadStatus = 'loading' | 'ready' | 'error'

// A reusable "hook" that loads the newest documents from a Firestore collection.
// <T> is a TypeScript "generic": it works for Story, Issue, or any other type.
function useCollection<T>(name: string, max: number) {
  const [items, setItems] = useState<T[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')

  useEffect(() => {
    let active = true // stops updates if the user leaves the page before loading finishes

    const q = query(collection(db, name), orderBy('publishedAt', 'desc'), limit(max))
    getDocs(q)
      .then((snapshot) => {
        if (!active) return
        setItems(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as T))
        setStatus('ready')
      })
      .catch((err) => {
        console.error(`Failed to load ${name}:`, err)
        if (active) setStatus('error')
      })

    return () => {
      active = false
    }
  }, [name, max])

  return { items, status }
}

// Public stories: anything an admin hid is left out
export function useStories() {
  const { items, status } = useCollection<Story>('stories', 40)
  return { items: items.filter((s) => !s.hidden), status }
}

// Public issues: drafts (still being reviewed) are left out
export function useIssues() {
  const { items, status } = useCollection<Issue>('issues', 50)
  return { items: items.filter((i) => i.status !== 'draft'), status }
}