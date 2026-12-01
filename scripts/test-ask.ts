import { answerQuestion } from './lib/ask'

// Usage: npx tsx scripts/test-ask.ts What happened with AI this week?
const question = process.argv.slice(2).join(' ') || 'What happened with AI this week?'

console.log(`❓ ${question}\n`)
const result = await answerQuestion(question)
console.log(`☕ ${result.answer}\n`)
for (const s of result.sources) {
  console.log(`   ↗ ${s.title} (${s.source})`)
}