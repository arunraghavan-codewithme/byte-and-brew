import Header from './components/Header'
import Footer from './components/Footer'

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 py-24 md:px-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Coming soon</p>
        <h1 className="mt-4 font-serif text-5xl md:text-7xl">Today&apos;s Brew</h1>
      </main>
      <Footer />
    </div>
  )
}

export default App