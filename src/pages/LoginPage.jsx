import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const from = location.state?.from?.pathname || '/'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      // Teachers → full dashboard; students/parents → own stats
      if (user.role === 'teacher') {
        navigate(from === '/login' ? '/' : from, { replace: true })
      } else {
        navigate('/mystats', { replace: true })
      }
    } catch (err) {
      const msg = err.response?.data?.errors?.email?.[0]
        || err.response?.data?.message
        || 'Login gagal. Periksa email dan password.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-charcoal flex flex-col items-center justify-center px-6">
      {/* Logo / title */}
      <div className="mb-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald/20 border border-emerald/30 flex items-center justify-center mx-auto mb-4 glow-emerald">
          <span className="text-3xl">🎯</span>
        </div>
        <h1 className="text-2xl font-black text-text-primary">Quwwah Archery</h1>
        <p className="text-text-secondary text-sm mt-1">Masuk ke akun pelatihan Anda</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm card p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="coach@quwwah.test"
              className="w-full bg-card-border/30 border border-card-border rounded-xl px-4 py-3 text-text-primary placeholder-text-muted text-sm focus:outline-none focus:border-emerald transition-colors"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full bg-card-border/30 border border-card-border rounded-xl px-4 py-3 text-text-primary placeholder-text-muted text-sm focus:outline-none focus:border-emerald transition-colors"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-900/30 border border-red-700/50 rounded-xl px-4 py-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-emerald text-charcoal font-bold text-sm glow-emerald active:scale-98 transition-transform disabled:opacity-60"
          >
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>

        {/* Demo hint */}
        <div className="border-t border-card-border pt-4">
          <p className="text-text-muted text-xs text-center">Demo accounts:</p>
          <div className="mt-2 space-y-1 text-xs text-text-secondary text-center">
            <p>🏫 <b>teacher@quwwah.test</b> / password</p>
            <p>🎯 <b>budi@quwwah.test</b> / password (student)</p>
            <p>👨‍👩‍👦 <b>parent@quwwah.test</b> / password (parent)</p>
          </div>
        </div>
      </div>
    </div>
  )
}
