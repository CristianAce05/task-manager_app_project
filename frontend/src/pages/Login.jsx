import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Moon, Sun } from 'lucide-react'
import { login as loginRequest } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const EASE = [0.16, 1, 0.3, 1]

const DEMO_EMAIL = 'demo@taskmanager.app'
const DEMO_PASSWORD = 'DemoPass2026!'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [demoLoading, setDemoLoading] = useState(false)
  const { login, token } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    if (token) { navigate('/dashboard'); return }
  }, [token, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await loginRequest(email, password)
      login(res.data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    }
  }

  async function handleTryDemo() {
    setError('')
    setDemoLoading(true)
    try {
      const res = await loginRequest(DEMO_EMAIL, DEMO_PASSWORD)
      login(res.data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Demo login failed. Please try again.')
      setDemoLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-20 size-72 rounded-full opacity-25 blur-[90px] pointer-events-none"
        style={{ background: 'var(--primary)', animation: 'floatGlow 12s ease-in-out infinite' }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-16 size-72 rounded-full opacity-20 blur-[90px] pointer-events-none"
        style={{ background: 'var(--progress)', animation: 'floatGlow 15s ease-in-out infinite reverse' }}
      />

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        className="absolute top-5 right-5 size-11 rounded-full z-10"
        aria-label="Toggle dark mode"
      >
        {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="relative z-10 w-full max-w-[380px]"
      >
        <div className="flex flex-col items-center text-center mb-7">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
            className="flex items-center justify-center size-16 rounded-[20px] bg-primary text-primary-foreground mb-4 shadow-lg"
            style={{ boxShadow: '0 10px 24px color-mix(in srgb, var(--primary) 40%, transparent)' }}
          >
            <Check className="size-8" strokeWidth={2.6} />
          </motion.div>
          <h1 className="text-[26px] font-bold tracking-tight">TaskManager</h1>
          <p className="text-[14.5px] text-muted-foreground mt-1">Organize the work that actually matters.</p>
        </div>

        <div className="grouped-list p-5">
          <Button
            type="button"
            onClick={handleTryDemo}
            disabled={demoLoading}
            className="w-full h-12 rounded-xl text-[15px] font-semibold"
            variant="secondary"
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
          </Button>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[12.5px] text-muted-foreground">or sign in</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="h-11 rounded-xl"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="h-11 rounded-xl"
              />
            </div>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[13.5px] text-destructive"
              >
                {error}
              </motion.p>
            )}
            <Button type="submit" className="w-full h-12 rounded-xl text-[15px] font-semibold mt-1">
              Log In
            </Button>
          </form>
        </div>

        <p className="text-center text-[13.5px] text-muted-foreground mt-5">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-primary font-semibold no-underline">
            Register
          </Link>
        </p>
      </motion.div>
    </div>
  )
}

export default Login
