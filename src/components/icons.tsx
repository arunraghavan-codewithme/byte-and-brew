type IconProps = { className?: string }

export function SearchIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

export function MenuIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function CloseIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function CupIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="16" className="fill-sand" />
      <path d="M9 13h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-5Z" className="fill-ink" />
      <path d="M20 14.5h1.5a2.5 2.5 0 0 1 0 5H20" className="stroke-ink" strokeWidth={1.6} />
      <path d="M12 9.5c0-1 1-1 1-2M15.5 9.5c0-1 1-1 1-2" className="stroke-terracotta" strokeWidth={1.4} strokeLinecap="round" />
    </svg>
  )
}