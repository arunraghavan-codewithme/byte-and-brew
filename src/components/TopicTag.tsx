import type { Topic } from '../types'

export default function TopicTag({ topic }: { topic: Topic }) {
  return (
    <span className="inline-block rounded-full bg-almond px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-terracotta">
      {topic}
    </span>
  )
}