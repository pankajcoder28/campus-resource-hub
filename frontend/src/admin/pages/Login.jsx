import { useState } from 'react'
import { ArrowLeft, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || `Sign in failed (${response.status})`)
      }
      if (!result.token) {
        throw new Error('The server did not return an admin token.')
      }

      localStorage.setItem('adminToken', result.token)
      const requestedPath = location.state?.from
      const destination =
        typeof requestedPath === 'string' &&
        requestedPath.startsWith('/admin/') &&
        requestedPath !== '/admin/login'
          ? requestedPath
          : '/admin/dashboard'

      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 text-slate-900">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mx-auto mb-7 flex w-fit items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          aria-label="Campus Resource Hub home"
        >
          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
            <img
              src={logo}
              alt=""
              className="absolute left-[-177%] top-[-89%] w-[710%] max-w-none"
            />
          </span>
          <span className="text-left text-sm font-bold leading-5 text-slate-900">
            Campus Resource
            <span className="block text-blue-700">Hub</span>
          </span>
        </Link>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          <div className="mb-7">
            <span className="mb-5 flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <LockKeyhole aria-hidden="true" size={23} />
            </span>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">
              Admin portal
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Sign in
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Sign in with your administrator credentials to manage the course catalog.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block text-sm font-medium text-slate-700">
              Admin email
              <input
                type="email"
                name="email"
                autoComplete="username"
                required
                value={credentials.email}
                onChange={(event) =>
                  setCredentials((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                placeholder="admin@example.com"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Password
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
                value={credentials.password}
                onChange={(event) =>
                  setCredentials((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                placeholder="Enter your password"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-800"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  <ShieldCheck aria-hidden="true" size={18} />
                  Sign in to admin
                </>
              )}
            </button>
          </form>

          <Link
            to="/"
            className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-slate-600 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <ArrowLeft aria-hidden="true" size={17} />
            Back to Campus Resource Hub
          </Link>
        </section>
      </div>
    </main>
  )
}

export default Login