import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import About from './pages/About'
import PageNotFound from './pages/PageNotFound'

import Nav from './components/navigation/Nav'
import Footer from './components/navigation/Footer'
import ScrollToTop from './ScrollToTop'

import Result from './pages/Result'
import Calculator from './pages/Calculator'
import StudyResource from './pages/StudyResource'
import Leaderboard from './pages/Leaderboard'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Terms from './pages/Terms'
import Login from './Login'

export default function App() {
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return (
    <div className='w-full min-h-screen select-none pt-28 flex flex-col bg-bg text-text'>
      <ScrollToTop />
      <Nav />

      {!isOnline && (
        <div className='w-full max-w-7xl mx-auto px-4 mb-3 print:hidden'>
          <div className='rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-dot text-amber-600 dark:text-amber-400 text-center'>
            You are offline — showing cached data where available.
          </div>
        </div>
      )}

      <main className='flex-1 w-full flex flex-col items-center relative z-10 bg-bg'>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/result" element={<Result />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/study-resources" element={<StudyResource />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}
