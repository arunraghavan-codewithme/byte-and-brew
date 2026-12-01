import type { Story } from '../types'
import { timeAgo } from '../lib/format'
import TopicTag from './TopicTag'
import SaveButton from './SaveButton'

export default function TopStory({ story }: { story: Story }) {
  return (
    <article className="overflow-hidden rounded-[28px] border border-line bg-white shadow-xl shadow-ink/5">
      {/* Decorative cover (replaced with real images later) */}
      <div className="relative h-52 bg-sand">
        <div className="absolute right-10 top-6 h-40 w-40 rounded-full bg-sugar/60" />
        <div className="absolute right-16 top-12 h-28 w-28 rounded-full border border-ink/20" />
        <div className="absolute left-8 top-16 space-y-3">
          <div className="h-0.5 w-32 bg-ink/25" />
          <div className="h-0.5 w-24 bg-ink/20" />
          <div className="h-0.5 w-28 bg-ink/15" />
        </div>
        <div className="absolute bottom-8 left-8 h-14 w-40 rounded-xl bg-ink/10" />
        <div className="absolute bottom-8 right-10 h-5 w-5 rounded-full bg-terracotta" />
        <span className="absolute left-5 top-5 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-sugar">
          ☕ Top story
        </span>
      </div>

      <div className="p-6 md:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <TopicTag topic={story.topic} />
            <span>{story.source}</span>
            <span>·</span>
            <span>{timeAgo(story.publishedAt)}</span>
          </div>
          <SaveButton story={story} />
        </div>
        <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight">{story.title}</h2>
        <p className="mt-3 text-muted">{story.summary}</p>
        <a
          href={story.url}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-block text-sm font-semibold text-terracotta hover:underline"
        >
          Read the full story ↗
        </a>
      </div>
    </article>
  )
}