import { readFileSync } from 'node:fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { sampleStories } from '../src/data/sampleStories'
import { sampleIssues } from '../src/data/sampleIssues'

// Log in to Firebase as admin using the secret key file
const serviceAccount = JSON.parse(readFileSync('service-account.json', 'utf8'))
initializeApp({ credential: cert(serviceAccount) })
const db = getFirestore()

async function seed() {
  // A "batch" saves everything in one go: either all succeed or none do
  const batch = db.batch()

  for (const story of sampleStories) {
    const { id, ...data } = story
    batch.set(db.collection('stories').doc(id), { ...data, isSample: true })
  }

  for (const issue of sampleIssues) {
    const { id, ...data } = issue
    batch.set(db.collection('issues').doc(id), { ...data, isSample: true })
  }

  await batch.commit()
  console.log(`✅ Uploaded ${sampleStories.length} stories and ${sampleIssues.length} issues to Firestore`)
}

seed().catch((err) => {
  console.error('❌ Upload failed:', err)
  process.exit(1)
})