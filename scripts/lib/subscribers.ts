import { randomBytes } from 'node:crypto'
import type { DocumentReference } from 'firebase-admin/firestore'
import { db } from './firebase'
import { SITE_URL } from './email'

export type Subscriber = {
  email: string
  unsubscribeToken: string
  ref: DocumentReference
}

export const unsubscribeUrl = (token: string) => `${SITE_URL}/unsubscribe?token=${token}`

// When someone clicks "Unsubscribe", the website saves their token in "unsubscribes".
// Here we find the matching subscriber and delete them, then clear the request.
export async function processUnsubscribes(): Promise<number> {
  const requests = await db.collection('unsubscribes').get()
  let removed = 0

  for (const request of requests.docs) {
    const matches = await db.collection('subscribers').where('unsubscribeToken', '==', request.id).get()
    const batch = db.batch()
    matches.docs.forEach((d) => batch.delete(d.ref))
    batch.delete(request.ref)
    await batch.commit()
    removed += matches.size
  }

  if (removed > 0) console.log(`👋 Removed ${removed} unsubscribed reader(s)`)
  return removed
}

// Get everyone, giving each subscriber a secret random unsubscribe token if they don't have one yet
export async function getSubscribers(): Promise<Subscriber[]> {
  const snapshot = await db.collection('subscribers').get()
  const subscribers: Subscriber[] = []

  for (const doc of snapshot.docs) {
    let token = doc.get('unsubscribeToken') as string | undefined
    if (!token) {
      token = randomBytes(16).toString('hex') // 32 random characters
      await doc.ref.update({ unsubscribeToken: token })
    }
    subscribers.push({ email: doc.get('email'), unsubscribeToken: token, ref: doc.ref })
  }

  return subscribers
}