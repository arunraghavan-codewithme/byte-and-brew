import { Type } from '@google/genai'
import { FieldValue } from 'firebase-admin/firestore'
import { db } from './lib/firebase'
import { createGemini, generate } from './lib/gemini'
import { TOPICS, type Topic, type IssueSource } from '../src/types'

// ---------- Settings ----------
const DAYS = 7 // look at stories from the last 7 days
const MAX_STORIES = 20 // send the 20 most important to Gemini
const MIN_STORIES = 3 // don't write an issue if there's less news than this

// Run with --force to write an issue even if one was written recently (useful for testing)
const force = process.argv.includes('--force')

type StoryDoc = {
  id: string
  title: string
  summary: string
  topic: Topic
  source: string
  url: string
  publishedAt: string
  importance?: number
  isSample?: boolean
  hidden?: boolean
}

type Draft = {
  title: string
  subtitle: string
  intro: string
  sections: { heading: string; body: string; storyIndexes: number[] }[]
  quote: string
  takeaways: string[]
  topics: string[]
}

const ai = createGemini()

async function main() {
  console.log("☕ Writing this week's Byte & Brew issue...")

  // 1. Don't write two issues in the same week (unless --force)
  const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  const recent = await db.collection('issues').where('publishedAt', '>=', fiveDaysAgo).get()
  const recentReal = recent.docs.filter((d) => d.get('isSample') !== true)
  if (recentReal.length > 0 && !force) {
    console.log('An issue was already written in the last 5 days. Skipping (use --force to override).')
    return
  }

  // 2. Get the week's most important stories (skipping any the admin hid)
  const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000).toISOString()
  const snapshot = await db.collection('stories').where('publishedAt', '>=', since).get()
  const stories = snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }) as StoryDoc)
    .filter((s) => s.isSample !== true && s.hidden !== true)
    .sort((a, b) => (b.importance ?? 0) - (a.importance ?? 0))
    .slice(0, MAX_STORIES)

  if (stories.length < MIN_STORIES) {
    console.log(`Only ${stories.length} stories this week (need ${MIN_STORIES}). Skipping.`)
    return
  }
  console.log(`🔎 Using the top ${stories.length} stories of the week`)

  // 3. Ask Gemini to write the issue
  const list = stories
    .map((s, i) => `[${i}] (${s.topic}, importance ${s.importance ?? '?'}) ${s.title}\n${s.summary}`)
    .join('\n\n')

  const prompt = `You are the editor of Byte & Brew, a calm weekly tech & AI newsletter for students and developers.
Write this week's issue using ONLY the stories below.

Rules:
- Only use facts from the stories. Never invent numbers, quotes, people, companies or events.
- If a story is a claim or report rather than a confirmed fact, say so (e.g. "reportedly", "according to").
- title: interesting but calm, max 70 characters. No clickbait, no emojis.
- subtitle: one sentence, max 160 characters.
- intro: 2-3 sentences introducing the week's main theme.
- sections: 3 or 4 sections. Each groups related stories.
  heading: max 60 characters.
  body: 3-4 sentences (60-100 words) in your own words: what happened and why it matters to students and developers.
  storyIndexes: the [index] numbers of the stories used in that section.
- quote: one short, memorable line of your own (max 20 words) that sums up the week. Do not attribute it to anyone.
- takeaways: exactly 3 short points, max 15 words each.
- topics: 1 to 3 of: ${TOPICS.join(', ')}.

Stories:
${list}`

  const { response, model } = await generate(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          intro: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                heading: { type: Type.STRING },
                body: { type: Type.STRING },
                storyIndexes: { type: Type.ARRAY, items: { type: Type.INTEGER } },
              },
              required: ['heading', 'body', 'storyIndexes'],
            },
          },
          quote: { type: Type.STRING },
          takeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
          topics: { type: Type.ARRAY, items: { type: Type.STRING, enum: [...TOPICS] } },
        },
        required: ['title', 'subtitle', 'intro', 'sections', 'quote', 'takeaways', 'topics'],
      },
    },
  })

  const draft = JSON.parse(response.text ?? '{}') as Draft
  console.log(`🤖 Written by ${model}`)

  // 4. Remove the sample issues (only happens the first time)
  const samples = await db.collection('issues').where('isSample', '==', true).get()
  if (!samples.empty) {
    const batch = db.batch()
    samples.docs.forEach((d) => batch.delete(d.ref))
    await batch.commit()
    console.log(`🧹 Removed ${samples.size} sample issues`)
  }

  // 5. Work out the next issue number
  const last = await db.collection('issues').orderBy('number', 'desc').limit(1).get()
  const number = last.empty ? 1 : Number(last.docs[0].get('number')) + 1

  // 6. Collect the original stories used, so readers can click through to the source
  const usedIndexes = new Set(draft.sections.flatMap((s) => s.storyIndexes))
  const sources: IssueSource[] = [...usedIndexes]
    .filter((i) => stories[i])
    .map((i) => ({ title: stories[i].title, url: stories[i].url, source: stories[i].source }))

  // 7. Estimate reading time (about 200 words per minute)
  const words = [draft.intro, ...draft.sections.map((s) => s.body), ...draft.takeaways].join(' ').split(/\s+/).length
  const readMinutes = Math.max(2, Math.round(words / 200))

  const validTopics = draft.topics.filter((t): t is Topic => (TOPICS as readonly string[]).includes(t))

  // Saved as a DRAFT: hidden from the website until it's sent on Sunday (or published by an admin)
  await db.collection('issues').doc(`issue-${number}`).set({
    number,
    title: draft.title.slice(0, 120),
    subtitle: draft.subtitle.slice(0, 220),
    intro: draft.intro,
    sections: draft.sections.slice(0, 4).map(({ heading, body }) => ({ heading, body })),
    quote: draft.quote,
    takeaways: draft.takeaways.slice(0, 3),
    topics: validTopics.length > 0 ? validTopics.slice(0, 3) : ['AI'],
    readMinutes,
    sources,
    status: 'draft',
    publishedAt: new Date().toISOString(),
    emailSent: false,
    createdAt: FieldValue.serverTimestamp(),
  })

  console.log(`📝 Saved Issue #${number} as a draft: ${draft.title}`)
  console.log('   Review it in the admin dashboard before Sunday 7:30am.')
  console.log('✅ Done!')
}

main().catch((err) => {
  console.error('❌ Weekly writer failed:', err)
  process.exit(1)
})