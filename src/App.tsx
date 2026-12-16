import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { Toaster } from '@/components/ui/sonner'
import { AuthLoadingScreen, ProtectedRoute, PublicRoute } from '@/components/common/ProtectedRoute'

const Home = lazy(() => import('./pages/Home'))
const GameScreen = lazy(() => import('./pages/GameScreen'))
const Dictionary = lazy(() => import('./pages/Dictionary'))

function App() {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<AuthLoadingScreen />}>
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            {/* "/" → Home (protected) */}
            <Route path="/" element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }/>

            {/* "/home" → Home (protected) */}
            <Route path="/home" element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }/>

            {/* "/login" → Login (public only — redirect if already signed in) */}
            <Route path="/login" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }/>

            {/* "/game" → GameScreen (protected) */}
            <Route path="/game" element={
              <ProtectedRoute>
                <GameScreen />
              </ProtectedRoute>
            }/>

            {/* "/dictionary" → Dictionary (protected) */}
            <Route path="/dictionary" element={
              <ProtectedRoute>
                <Dictionary />
              </ProtectedRoute>
            }/>

            {/* Catch-all → redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
      <Toaster position="top-center" visibleToasts={1} />
    </MotionConfig>
  )
}

export default App
