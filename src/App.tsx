import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import UserDataProvider from './lib/UserDataProvider'
import HomePage from './pages/HomePage'

// These pages are only downloaded when someone opens them (faster first load)
const WeeklyPage = lazy(() => import('./pages/WeeklyPage'))
const ArchivePage = lazy(() => import('./pages/ArchivePage'))
const UnsubscribePage = lazy(() => import('./pages/UnsubscribePage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const AskPage = lazy(() => import('./pages/AskPage'))
const SignInPage = lazy(() => import('./pages/SignInPage'))
const MyBrewPage = lazy(() => import('./pages/MyBrewPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage'))

// Shown for a split second while a page downloads
function PageLoading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 md:px-10">
      <div className="h-4 w-32 animate-pulse rounded-full bg-almond" />
      <div className="mt-6 h-14 w-2/3 animate-pulse rounded-2xl bg-almond" />
      <div className="mt-4 h-5 w-1/2 animate-pulse rounded-full bg-almond" />
      <div className="mt-12 h-72 animate-pulse rounded-[28px] bg-almond" />
    </div>
  )
}

function App() {
  return (
    <UserDataProvider>
      <div className="flex min-h-screen flex-col">
        <ScrollToTop />
        <Header />
        <main className="flex-1">
          <Suspense fallback={<PageLoading />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/weekly" element={<WeeklyPage />} />
              <Route path="/weekly/:id" element={<WeeklyPage />} />
              <Route path="/archive" element={<ArchivePage />} />
              <Route path="/unsubscribe" element={<UnsubscribePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/ask" element={<AskPage />} />
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/me" element={<MyBrewPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<ComingSoonPage title="Page not found" label="404" />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </UserDataProvider>
  )
}

export default App