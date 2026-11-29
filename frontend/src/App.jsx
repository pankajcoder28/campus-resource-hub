
import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import About from "./pages/About";
import Courses from './pages/Courses.jsx'
import SemesterSelection from './pages/SemesterSelection.jsx'
import Dashboard from './admin/pages/dashboard.jsx'
import AddCourses from './admin/pages/AddCourses.jsx'
import Login from './admin/pages/Login.jsx'
import Connect from "./pages/Connect";
import Footer from './components/Footer.jsx'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'

function RequireAdmin() {
  const location = useLocation()
  const [authState, setAuthState] = useState(() =>
    localStorage.getItem('adminToken') ? 'checking' : 'unauthenticated',
  )
  const [authError, setAuthError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const token = localStorage.getItem('adminToken')

    if (!token) {
      return undefined
    }

    const controller = new AbortController()

    async function verifyAdmin() {
      setAuthError('')

      try {
        const response = await fetch(`${API_BASE_URL}/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        const result = await response.json()

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('adminToken')
          setAuthState('unauthenticated')
          return
        }
        if (!response.ok) {
          throw new Error(result.message || `Admin verification failed (${response.status})`)
        }

        setAuthState('authenticated')
      } catch (error) {
        if (error.name !== 'AbortError') {
          setAuthError(error.message)
          setAuthState('error')
        }
      }
    }

    verifyAdmin()
    return () => controller.abort()
  }, [retryCount])

  if (authState === 'unauthenticated') {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (authState === 'error') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10">
        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <h1 className="text-xl font-bold text-slate-900">Could not verify admin access</h1>
          <p role="alert" className="mt-3 text-sm leading-6 text-slate-600">
            {authError}
          </p>
          <button
            type="button"
            onClick={() => {
              if (!localStorage.getItem('adminToken')) {
                setAuthState('unauthenticated')
                return
              }

              setAuthState('checking')
              setRetryCount((count) => count + 1)
            }}
            className="mt-6 min-h-11 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Try again
          </button>
        </section>
      </main>
    )
  }

  if (authState !== 'authenticated') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoaderCircle
          aria-label="Verifying admin access"
          role="status"
          className="animate-spin text-blue-700"
          size={32}
        />
      </main>
    )
  }

  return <Outlet />
}

function AppRoutes() {
  const { pathname } = useLocation()
  const isAdminPage = pathname.startsWith('/admin/')

  return (
    <>
      {!isAdminPage && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:courseId" element={<SemesterSelection />} />
        <Route
          path="/courses/:courseId/semesters/:semesterNumber"
          element={<SemesterSelection />}
        />
        <Route path="/about" element={<About />} />
        <Route path="/connect" element={<Connect />} />
        <Route path="/admin/login" element={<Login />} />
        <Route element={<RequireAdmin />}>
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/courses/new" element={<AddCourses />} />
        </Route>
      </Routes>
      {!isAdminPage && <Footer />}
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
