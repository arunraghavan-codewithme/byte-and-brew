import { createHash } from 'node:crypto'
import Parser from 'rss-parser'
import { Type } from '@google/genai'
import { FieldValue, type DocumentReference } from 'firebase-admin/firestore'
import { db } from './lib/firebase'
import { createGemini, generate } from './lib/gemini'
import { TOPICS, type Topic } from '../src/types'

// ---------- Settings ----------
const FEEDS = [
  { source: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
  { source: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' },
  { source: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/technology-lab' },
  { source: 'MIT Technology Review', url: 'https://www.technologyreview.com/feed/' },
  { source: 'Hacker News', url: 'https://hnrss.org/frontpage?points=100' },
]
const MAX_AGE_HOURS = 36 // ignore headlines older than this
const MAX_CANDIDATES = 40 // how many headlines to send to Gemini per run
const MAX_NEW_STORIES = 12 // how many stories to save per run
const KEEP_DAYS = 30 // delete stories older than this

// Links to these sites are posts, threads or videos, not news articles, so we never use them
const BLOCKED_DOMAINS = [
  'twitter.com',
  'x.com',
  'reddit.com',
  'youtube.com',
  'youtu.be',
  'facebook.com',
  'instagram.com',
  'tiktok.com',
  'linkedin.com',
  'threads.net',
  'bsky.app',
  'mastodon.social',
  'news.ycombinator.com',
]

function isBlockedUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return BLOCKED_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))
  } catch {
    return true // not a valid link, so skip it
  }
}

// ---------- Setup ----------
const ai = createGemini()
const parser = new Parser({
  timeout: 15_000,
  headers: { 'User-Agent': 'ByteAndBrewBot/1.0 (+https://byte-and-brew.web.app)' },
})

type Candidate = {
  id: string
  title: string
  snippet: string
  url: string
  source: string
  publishedAt: string
}

type AiStory = {
  index: number
  keep: boolean
  title: string
  summary: string
  topic: string
  importance: number
}

// The same article URL always gets the same ID, so we never save a story twice
const storyId = (url: string) => createHash('sha1').update(url).digest('hex').slice(0, 20)

// ---------- 1. Collect headlines from all feeds ----------
async function collectHeadlines(): Promise<Candidate[]> {
  const cutoff = Date.now() - MAX_AGE_HOURS * 60 * 60 * 1000

  // allSettled = if one news site is down, the others still work
  const results = await Promise.allSettled(FEEDS.map((feed) => parser.parseURL(feed.url)))

  const candidates: Candidate[] = []
  const seen = new Set<string>()
  let blocked = 0

  results.forEach((result, i) => {
    const source = FEEDS[i].source
    if (result.status === 'rejected') {
      console.warn(`⚠️  Could not read ${source}: ${result.reason}`)
      return
    }
    console.log(`📰 ${source}: ${result.value.items.length} headlines`)

    for (const item of result.value.items) {
      const url = item.link?.trim()
      const title = item.title?.trim()
      if (!url || !title) continue

      if (isBlockedUrl(url)) {
        blocked++
        continue
      }

      const date = item.isoDate ? new Date(item.isoDate) : new Date()
      if (date.getTime() < cutoff) continue

      const id = storyId(url)
      if (seen.has(id)) continue
      seen.add(id)

      candidates.push({
        id,
        title,
        url,
        source,
        publishedAt: date.toISOString(),
        snippet: (item.contentSnippet ?? '').replace(/\s+/g, ' ').slice(0, 400),
      })
    }
  })

  if (blocked > 0) console.log(`🚫 Skipped ${blocked} social media / forum links`)

  // Newest first
  return candidates.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

// ---------- 2. Skip stories we already saved ----------
async function removeExisting(candidates: Candidate[]): Promise<Candidate[]> {
  if (candidates.length === 0) return candidates
  const snapshots = await db.getAll(...candidates.map((c) => db.collection('stories').doc(c.id)))
  return candidates.filter((_, i) => !snapshots[i].exists)
}

// ---------- 3. Ask Gemini to pick, rewrite and summarise ----------
async function summarise(candidates: Candidate[]): Promise<AiStory[]> {
  const list = candidates
    .map((c, i) => `[${i}] ${c.title}\nSource: ${c.source}\nSnippet: ${c.snippet || '(none)'}`)
    .join('\n\n')

  const prompt = `You are the editor of Byte & Brew, a calm daily tech & AI news site for students and developers.
For each headline below, decide whether to include it and write a short entry.

Rules:
- keep = true only for stories about technology, AI, chips/hardware, big tech companies, startups, developer tools or tech policy.
- keep = false for anything else: sports, unrelated politics, shopping deals, product discounts, job posts, polls, or "Ask HN"/"Show HN" style posts.
- keep = false for rumours, personal opinions or unverified claims that are not reported as news.
- title: a clear, neutral headline in your own words (max 90 characters). No clickbait, no emojis.
- summary: 1-2 sentences (max 45 words) in your own words saying what happened and why it matters.
  Only use facts from the headline and snippet. Do not invent details. Do not copy sentences from the snippet.
  If something is a claim or report rather than a confirmed fact, say so (e.g. "according to", "reportedly").
- topic: exactly one of: ${TOPICS.join(', ')}.
- importance: 1 (minor) to 10 (major news most readers should know about today).
Return one entry for every headline, using its [index].

Headlines:
${list}`

  const { response, model } = await generate(ai, {
    contents: prompt,
    config: {
      // Force Gemini to reply with JSON in exactly this shape
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            index: { type: Type.INTEGER },
            keep: { type: Type.BOOLEAN },
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            topic: { type: Type.STRING, enum: [...TOPICS] },
            importance: { type: Type.INTEGER },
          },
          required: ['index', 'keep', 'title', 'summary', 'topic', 'importance'],
        },
      },
    },
  })

  console.log(`🤖 Summarised with ${model}`)
  return JSON.parse(response.text ?? '[]') as AiStory[]
}

// ---------- 4. Save the best stories ----------
async function saveStories(candidates: Candidate[], aiStories: AiStory[]): Promise<number> {
  const picked = aiStories
    .filter((s) => s.keep && candidates[s.index] && (TOPICS as readonly string[]).includes(s.topic))
    .sort((a, b) => b.importance - a.importance)
    .slice(0, MAX_NEW_STORIES)

  const batch = db.batch()
  for (const s of picked) {
    const original = candidates[s.index]
    batch.set(db.collection('stories').doc(original.id), {
      title: s.title.slice(0, 140),
      summary: s.summary.slice(0, 400),
      topic: s.topic as Topic,
      source: original.source,
      url: original.url,
      publishedAt: original.publishedAt,
      importance: Math.min(10, Math.max(1, Math.round(s.importance))),
      isTopStory: false,
      createdAt: FieldValue.serverTimestamp(),
    })
  }
  await batch.commit()
  return picked.length
}

// ---------- 5. Remove sample, very old, and social media stories ----------
async function cleanUp() {
  const cutoff = new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000).toISOString()
  const all = await db.collection('stories').get()

  // Use a Map so the same document is never deleted twice
  const toDelete = new Map<string, DocumentReference>()
  let samples = 0
  let old = 0
  let social = 0

  for (const doc of all.docs) {
    if (doc.get('isSample') === true) {
      toDelete.set(doc.id, doc.ref)
      samples++
    } else if (String(doc.get('publishedAt') ?? '') < cutoff) {
      toDelete.set(doc.id, doc.ref)
      old++
    } else if (isBlockedUrl(String(doc.get('url') ?? ''))) {
      toDelete.set(doc.id, doc.ref)
      social++
    }
  }

  if (toDelete.size === 0) return
  const batch = db.batch()
  toDelete.forEach((ref) => batch.delete(ref))
  await batch.commit()
  console.log(`🧹 Removed ${samples} sample, ${old} old and ${social} social media stories`)
}

// ---------- 6. Pick today's top story ----------
async function updateTopStory() {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const recent = await db.collection('stories').where('publishedAt', '>=', since).get()
  if (recent.empty) return

  const best = recent.docs.reduce((a, b) =>
    (b.get('importance') ?? 0) > (a.get('importance') ?? 0) ? b : a,
  )

  const currentTop = await db.collection('stories').where('isTopStory', '==', true).get()
  const batch = db.batch()
  currentTop.docs.forEach((doc) => {
    if (doc.id !== best.id) batch.update(doc.ref, { isTopStory: false })
  })
  batch.update(best.ref, { isTopStory: true })
  await batch.commit()
  console.log(`⭐ Top story: ${best.get('title')}`)
}

// ---------- Run everything ----------
async function main() {
  console.log('☕ Byte & Brew news robot starting...')

  const all = await collectHeadlines()
  const fresh = (await removeExisting(all)).slice(0, MAX_CANDIDATES)
  console.log(`🔎 ${all.length} recent headlines, ${fresh.length} new`)

  let saved = 0
  if (fresh.length > 0) {
    const aiStories = await summarise(fresh)
    saved = await saveStories(fresh, aiStories)
  }
  console.log(`💾 Saved ${saved} new stories`)

  await cleanUp()
  await updateTopStory()

  console.log('✅ Done!')
}

main().catch((err) => {
  console.error('❌ News robot failed:', err)
  process.exit(1)
})