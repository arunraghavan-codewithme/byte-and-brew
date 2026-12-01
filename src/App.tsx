import { Routes, Route } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import HomePage from './pages/HomePage'
import WeeklyPage from './pages/WeeklyPage'
import ArchivePage from './pages/ArchivePage'
import UnsubscribePage from './pages/UnsubscribePage'
import AdminPage from './pages/AdminPage'
import AskPage from './pages/AskPage'
import ComingSoonPage from './pages/ComingSoonPage'

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/weekly" element={<WeeklyPage />} />
          <Route path="/weekly/:id" element={<WeeklyPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/unsubscribe" element={<UnsubscribePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/ask" element={<AskPage />} />
          <Route path="/about" element={<ComingSoonPage title="About Byte & Brew" />} />
          <Route path="/signin" element={<ComingSoonPage title="Sign in" />} />
          <Route path="*" element={<ComingSoonPage title="Page not found" label="404" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App