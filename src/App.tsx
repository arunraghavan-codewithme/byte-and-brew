import { Routes, Route } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import UserDataProvider from './lib/UserDataProvider'
import HomePage from './pages/HomePage'
import WeeklyPage from './pages/WeeklyPage'
import ArchivePage from './pages/ArchivePage'
import UnsubscribePage from './pages/UnsubscribePage'
import AdminPage from './pages/AdminPage'
import AskPage from './pages/AskPage'
import SignInPage from './pages/SignInPage'
import MyBrewPage from './pages/MyBrewPage'
import ComingSoonPage from './pages/ComingSoonPage'

function App() {
  return (
    <UserDataProvider>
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
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/me" element={<MyBrewPage />} />
            <Route path="/about" element={<ComingSoonPage title="About Byte & Brew" />} />
            <Route path="*" element={<ComingSoonPage title="Page not found" label="404" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </UserDataProvider>
  )
}

export default App