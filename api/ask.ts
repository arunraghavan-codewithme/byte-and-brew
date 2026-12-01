import { createHash } from 'node:crypto'
import { FieldValue } from 'firebase-admin/firestore'
import { db } from '../scripts/lib/firebase.js'
import { answerQuestion } from '../scripts/lib/ask.js'

// Only our own website is allowed to call this API
const ALLOWED_ORIGINS = [
  'https://byte-and-brew.web.app',
  'https://byte-and-brew.firebaseapp.com',
  'http://localhost:5173',
]

// Free-tier safety limits (stops anyone burning our Gemini quota)
const PER_PERSON_DAILY = 10
const TOTAL_DAILY = 300

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin') ?? ''
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  }
  if (ALLOWED_ORIGINS.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin
  }
  return headers
}

function json(request: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(request), 'Content-Type': 'application/json' },
  })
}

export function OPTIONS(request: Request): Response {
  return new Response(null, { status: 204, headers: corsHeaders(request) })
}

async function withinLimits(ip: string): Promise<boolean> {
  const today = new Date().toISOString().slice(0, 10)
  // We never store the real IP, only a short one-way hash of it
  const ipHash = createHash('sha256').update(ip).digest('hex').slice(0, 16)

  const personRef = db.collection('askUsage').doc(`${today}_${ipHash}`)
  const totalRef = db.collection('askUsage').doc(`${today}_total`)

  return db.runTransaction<boolean>(async (tx) => {
    const [person, total] = await tx.getAll(personRef, totalRef)
    const personCount = (person.data()?.count as number | undefined) ?? 0
    const totalCount = (total.data()?.count as number | undefined) ?? 0

    if (personCount >= PER_PERSON_DAILY || totalCount >= TOTAL_DAILY) {
      return false
    }

    tx.set(personRef, { count: FieldValue.increment(1), date: today }, { merge: true })
    tx.set(totalRef, { count: FieldValue.increment(1), date: today }, { merge: true })
    return true
  })
}

export async function POST(request: Request): Promise<Response> {
  let question = ''
  try {
    const body = (await request.json()) as { question?: unknown }
    question = typeof body.question === 'string' ? body.question.trim() : ''
  } catch {
    // Bad JSON is handled by the check below
  }

  if (question.length < 3 || question.length > 300) {
    return json(request, 400, { error: 'Please ask a question between 3 and 300 characters.' })
  }

  const ip = (request.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim()

  try {
    if (!(await withinLimits(ip))) {
      return json(request, 429, {
        error: "You've reached today's question limit. The Brew is back tomorrow ☕",
      })
    }

    const result = await answerQuestion(question)
    return json(request, 200, result)
  } catch (err) {
    console.error(err)
    return json(request, 503, {
      error: 'The Brew is a little busy right now. Please try again in a minute.',
    })
  }
}