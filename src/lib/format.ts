// Turns a date into "5m ago", "3h ago", "Yesterday", "4d ago"
export function timeAgo(iso: string): string {
    const minutes = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60_000))
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.round(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.round(hours / 24)
    return days === 1 ? 'Yesterday' : `${days}d ago`
  }
  
  // "Sunday, 29 November 2026"
  export function formatLongDate(date: Date = new Date()): string {
    return date.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }
  
  // "29 Nov 2026"
  export function formatShortDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  
  // "November 2026"
  export function formatMonthYear(iso: string): string {
    return new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  }