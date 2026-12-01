import Parser from 'rss-parser'
import { FEEDS, FEED_USER_AGENT } from './lib/feeds'

// Usage: npx tsx scripts/test-feeds.ts
const parser = new Parser({ timeout: 15_000, headers: { 'User-Agent': FEED_USER_AGENT } })

for (const feed of FEEDS) {
  try {
    const result = await parser.parseURL(feed.url)
    const latest = result.items[0]?.title ?? 'none'
    console.log(`✅ ${feed.source}: ${result.items.length} headlines (latest: ${latest})`)
  } catch (err) {
    console.log(`❌ ${feed.source}: ${(err as Error).message}`)
  }
}