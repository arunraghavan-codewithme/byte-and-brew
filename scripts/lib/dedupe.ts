import { Type } from '@google/genai'
import { createGemini, generate } from './gemini.js'

export type DuplicateMatch = { index: number; sameAs: string }

// One focused job: find NEW headlines that repeat a PUBLISHED one, or an earlier NEW one
export async function findDuplicates(
  newTitles: string[],
  publishedTitles: string[],
): Promise<DuplicateMatch[]> {
  if (newTitles.length === 0) return []

  const published =
    publishedTitles.length > 0 ? publishedTitles.map((t) => `- ${t}`).join('\n') : '(none)'
  const fresh = newTitles.map((t, i) => `[${i}] ${t}`).join('\n')

  const prompt = `You check a tech news site for duplicate stories.

A NEW headline is a DUPLICATE if it reports the same news event as:
  (a) any PUBLISHED headline, or
  (b) a NEW headline with a SMALLER number.

"Same news event" means the same underlying news, even if it is worded differently or comes from a different outlet.
Example: "Jensen Huang faces congressional hearings" and "Nvidia CEO prepares to testify before Congress" are the SAME event.

NOT a duplicate: a different event about the same company, or a genuinely new development
in an ongoing story (a result, a new announcement, an official response).

For every duplicate, return its number and the headline it repeats.
If there are no duplicates, return an empty list.

PUBLISHED:
${published}

NEW:
${fresh}`

  const ai = createGemini()
  const { response } = await generate(ai, {
    contents: prompt,
    config: {
      temperature: 0,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          duplicates: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                index: { type: Type.INTEGER },
                sameAs: { type: Type.STRING },
              },
              required: ['index', 'sameAs'],
            },
          },
        },
        required: ['duplicates'],
      },
    },
  })

  const parsed = JSON.parse(response.text ?? '{}') as { duplicates?: DuplicateMatch[] }
  const seen = new Set<number>()
  return (parsed.duplicates ?? []).filter((d) => {
    const valid = Number.isInteger(d.index) && d.index >= 0 && d.index < newTitles.length
    if (!valid || seen.has(d.index)) return false
    seen.add(d.index)
    return true
  })
}