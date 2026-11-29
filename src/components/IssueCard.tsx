import { Link } from 'react-router'
import type { Issue } from '../types'
import { formatShortDate } from '../lib/format'
import TopicTag from './TopicTag'

const covers = ['bg-sand', 'bg-tan', 'bg-sugar']

type IssueCardProps = {
  issue: Issue
  index?: number
}

export default function IssueCard({ issue, index = 0 }: IssueCardProps) {
  return (
    <Link to={`/weekly/${issue.id}`} className="group flex h-full flex-col">
      <div className={`relative h-48 overflow-hidden rounded-3xl ${covers[index % covers.length]}`}>
        <div className="absolute -right-6 top-6 h-36 w-36 rounded-full bg-white/40" />
        <div className="absolute right-4 top-14 h-20 w-20 rounded-full border border-ink/20" />
        <div className="absolute bottom-6 left-6 h-10 w-28 rounded-lg bg-ink/10" />
        <span className="absolute left-6 top-5 font-serif text-5xl text-ink/80">#{issue.number}</span>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted">
        {issue.topics[0] && <TopicTag topic={issue.topics[0]} />}
        <span>{formatShortDate(issue.publishedAt)}</span>
        <span>·</span>
        <span>{issue.readMinutes} min read</span>
      </div>
      <h3 className="mt-3 font-serif text-2xl font-semibold leading-snug transition group-hover:text-terracotta">
        {issue.title}
      </h3>
      <p className="mt-2 text-muted">{issue.subtitle}</p>
    </Link>
  )
}