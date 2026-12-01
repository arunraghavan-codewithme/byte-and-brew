import type { Story } from '../types'
import type { SavedStory } from '../lib/userData'
import { timeAgo } from '../lib/format'
import TopicTag from './TopicTag'
import SaveButton from './SaveButton'

export default function StoryCard({ story }: { story: Story | SavedStory }) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-ink/5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <TopicTag topic={story.topic} />
          <span>{story.source}</span>
          <span>·</span>
          <span>{timeAgo(story.publishedAt)}</span>
        </div>
        <SaveButton story={story} />
      </div>
      <h3 className="mt-4 font-serif text-2xl font-semibold leading-snug">{story.title}</h3>
      <p className="mt-3 flex-1 text-muted">{story.summary}</p>
      <a
        href={story.url}
        target="_blank"
        rel="noreferrer"
        className="mt-5 text-sm font-semibold text-terracotta hover:underline"
      >
        Read the full story ↗
      </a>
    </article>
  )
}