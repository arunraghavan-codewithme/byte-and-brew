import { CupIcon } from './icons'

export default function Logo() {
  return (
    <a href="/" className="flex items-center gap-2.5" aria-label="Byte & Brew home">
      <CupIcon />
      <span className="font-serif text-2xl font-semibold tracking-tight">Byte &amp; Brew</span>
    </a>
  )
}