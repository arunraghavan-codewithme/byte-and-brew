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

export function useStories() {
  return useCollection<Story>('stories', 30)
}

export function useIssues() {
  return useCollection<Issue>('issues', 50)
}