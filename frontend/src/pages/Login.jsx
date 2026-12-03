import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { login as loginRequest } from '../api/auth'
import { getTasks, createTask, deleteTask } from '../api/tasks'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const EASE = [0.16, 1, 0.3, 1]

const DEMO_EMAIL = 'demo@taskmanager.app'
const DEMO_PASSWORD = 'DemoPass2026!'

function isoDaysFromNow(offset) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d.toISOString().slice(0, 10)
}

function buildDemoSeedTasks() {
  return [
    { title: 'Design landing page mockups', description: 'Explore three visual directions before picking one to build', status: 'completed', due_date: isoDaysFromNow(-4) },
    { title: 'Set up CI pipeline', description: 'Lint, test, and build on every push to main', status: 'completed', due_date: isoDaysFromNow(-2) },
    { title: 'Implement search and filtering', description: 'Debounced title search plus status filter chips', status: 'in_progress', due_date: isoDaysFromNow(2) },
    { title: 'Write API documentation', description: 'Cover auth, tasks, and error response shapes', status: 'pending', due_date: isoDaysFromNow(5) },
    { title: 'Fix dark mode contrast issues', description: 'Muted text fails AA against the card surface', status: 'pending', due_date: isoDaysFromNow(1) },
  ]
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [demoLoading, setDemoLoading] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const { login, token } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    if (token) { navigate('/dashboard'); return }
  }, [token, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoginLoading(true)
    try {
      const res = await loginRequest(email, password)
      login(res.data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
      setLoginLoading(false)
    }
  }

  async function handleTryDemo() {
    setError('')
    setDemoLoading(true)
    try {
      const res = await loginRequest(DEMO_EMAIL, DEMO_PASSWORD)
      const demoToken = res.data.token

      // Reset the shared demo account to a clean, known state before every
      // visit — otherwise it accumulates whoever's test tasks piled up.
      try {
        const existing = await getTasks(demoToken)
        await Promise.all(existing.data.tasks.map(t => deleteTask(demoToken, t.id)))
        await Promise.all(buildDemoSeedTasks().map(t => createTask(demoToken, t)))
      } catch {
        // Best-effort reset — if it fails, the demo still logs in with
        // whatever state the account was already in rather than blocking.
      }

      login(demoToken)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Demo login failed. Please try again.')
      setDemoLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      {/* Brand panel — hidden on narrow screens */}
      <div
        className="login-brand-panel"
        style={{
          flex: '1 1 45%',
          background: 'linear-gradient(155deg, var(--primary), #2a1a4a 65%)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 56px',
          color: '#fff',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', top: '-80px', right: '-60px',
            width: 320, height: 320, borderRadius: '50%',
            background: 'var(--accent)', filter: 'blur(90px)', opacity: 0.45,
            animation: 'floatGlow 11s ease-in-out infinite',
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', bottom: '-100px', left: '-40px',
            width: 260, height: 260, borderRadius: '50%',
            background: 'var(--gold)', filter: 'blur(90px)', opacity: 0.3,
            animation: 'floatGlow 14s ease-in-out infinite reverse',
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', top: '40%', left: '55%',
            width: 180, height: 180, borderRadius: '50%',
            background: '#fff', filter: 'blur(100px)', opacity: 0.12,
            animation: 'floatGlow 9s ease-in-out infinite',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="14" stroke="#fff" strokeWidth="2.5" />
            <polyline points="9,16 14,21 23,11" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800 }}>TaskManager</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          style={{ position: 'relative', zIndex: 1, maxWidth: 380 }}
        >
          <h1 style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1, marginBottom: 16 }}>
            Organize the work that actually matters.
          </h1>
          <p style={{ fontSize: 16, opacity: 0.85, lineHeight: 1.6, fontFamily: 'var(--font-body)' }}>
            Track tasks, deadlines, and progress in one place — built for
            teams who'd rather ship than manage spreadsheets.
          </p>
        </motion.div>

        <p style={{ position: 'relative', zIndex: 1, fontSize: 13, opacity: 0.6, fontFamily: 'var(--font-body)' }}>
          © 2026 TaskManager
        </p>
      </div>

      {/* Form panel */}
      <div
        style={{
          flex: '1 1 55%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          position: 'relative',
        }}
      >
        <button
          type="button"
          onClick={toggleTheme}
          className="btn btn-ghost btn-sm"
          style={{ position: 'absolute', top: 24, right: 24 }}
          aria-label="Toggle dark mode"
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.15 }}
          style={{ maxWidth: 380, width: '100%' }}
        >
          <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Welcome back</h2>
          <p style={{ margin: '0 0 24px', fontSize: 15, color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
            Sign in to keep your work moving.
          </p>

          <motion.button
            type="button"
            onClick={handleTryDemo}
            disabled={demoLoading || loginLoading}
            className="btn btn-accent btn-block"
            whileHover={demoLoading ? undefined : { scale: 1.015, boxShadow: '0 10px 24px var(--shadow)' }}
            whileTap={demoLoading ? undefined : { scale: 0.98 }}
          >
            {demoLoading ? (
              <motion.span
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
              >
                Loading demo…
              </motion.span>
            ) : (
              'Try the Demo — no signup needed'
            )}
          </motion.button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>or sign in</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              disabled={loginLoading}
              className="field"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              disabled={loginLoading}
              className="field"
            />
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ color: 'var(--danger)', margin: 0, fontSize: 14 }}
              >
                {error}
              </motion.p>
            )}
            <motion.button
              type="submit"
              disabled={loginLoading || demoLoading}
              className="btn btn-primary btn-block"
              whileHover={loginLoading ? undefined : { scale: 1.015, boxShadow: '0 10px 24px var(--shadow)' }}
              whileTap={loginLoading ? undefined : { scale: 0.98 }}
            >
              {loginLoading ? 'Logging in…' : 'Log In'}
            </motion.button>
          </form>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14, color: 'var(--muted)' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>
              Register
            </Link>
          </p>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .login-brand-panel { display: none !important; }
        }
      `}</style>
    </div>
  )
}

export default Login
