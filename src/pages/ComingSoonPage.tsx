import { Link } from 'react-router'

type ComingSoonPageProps = {
  title: string
  label?: string
}

export default function ComingSoonPage({ title, label = 'Coming soon' }: ComingSoonPageProps) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-32 md:px-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">{label}</p>
      <h1 className="mt-4 font-serif text-5xl md:text-7xl">{title}</h1>
      <Link to="/" className="mt-8 inline-block font-semibold text-terracotta hover:underline">
        ← Back to Today&apos;s Brew
      </Link>
    </section>
  )
}