import { db } from './lib/firebase'
import { findDuplicates } from './lib/dedupe'

// Usage:
//   npx tsx scripts/dedupe-stories.ts           → only SHOWS duplicates (safe)
//   npx tsx scripts/dedupe-stories.ts --delete  → actually deletes them
const HOURS = 72
const shouldDelete = process.argv.includes('--delete')

const since = new Date(Date.now() - HOURS * 60 * 60 * 1000).toISOString()
const snap = await db.collection('stories').where('publishedAt', '>=', since).get()

// Top story first, then most important, then oldest, so the best version is always kept
const stories = snap.docs
  .filter((d) => d.get('hidden') !== true)
  .sort(
    (a, b) =>
      Number(b.get('isTopStory') === true) - Number(a.get('isTopStory') === true) ||
      (b.get('importance') ?? 0) - (a.get('importance') ?? 0) ||
      String(a.get('publishedAt')).localeCompare(String(b.get('publishedAt'))),
  )

console.log(`🔎 Checking ${stories.length} stories from the last ${HOURS} hours...`)
const duplicates = await findDuplicates(
  stories.map((d) => String(d.get('title') ?? '')),
  [],
)

const toDelete = duplicates.filter((d) => stories[d.index].get('isTopStory') !== true)

if (toDelete.length === 0) {
  console.log('✅ No duplicates found.')
} else {
  console.log(`🔁 Found ${toDelete.length} duplicates:`)
  for (const d of toDelete) {
    const s = stories[d.index]
    console.log(`   - ${s.get('title')} (${s.get('source')})  →  same as "${d.sameAs}"`)
  }

  if (shouldDelete) {
    const batch = db.batch()
    toDelete.forEach((d) => batch.delete(stories[d.index].ref))
    await batch.commit()
    console.log(`🗑️  Deleted ${toDelete.length} duplicate stories.`)
  } else {
    console.log('\nℹ️  Nothing deleted yet. Check the list, then run again with --delete')
  }
}