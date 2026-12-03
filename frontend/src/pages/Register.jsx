import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { register as registerRequest } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const EASE = [0.16, 1, 0.3, 1]

function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { token } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    if (token) { navigate('/dashboard'); return }
  }, [token, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await registerRequest(email, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
      setSubmitting(false)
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
            Start shipping instead of scheduling.
          </h1>
          <p style={{ fontSize: 16, opacity: 0.85, lineHeight: 1.6, fontFamily: 'var(--font-body)' }}>
            Create an account to track your own tasks, deadlines, and
            progress — or skip this and try the live demo instead.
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
          <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Create account</h2>
          <p style={{ margin: '0 0 24px', fontSize: 15, color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
            Start managing your tasks today.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              disabled={submitting}
              className="field"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              disabled={submitting}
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
              disabled={submitting}
              className="btn btn-primary btn-block"
              whileHover={submitting ? undefined : { scale: 1.015, boxShadow: '0 10px 24px var(--shadow)' }}
              whileTap={submitting ? undefined : { scale: 0.98 }}
            >
              {submitting ? 'Creating account…' : 'Register'}
            </motion.button>
          </form>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14, color: 'var(--muted)' }}>
            Already have an account?{' '}
            <Link to="/" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>
              Log in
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

export default Register
