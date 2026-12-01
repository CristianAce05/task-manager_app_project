import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutGrid, Clock, Zap, CheckCircle2, Search, Plus, Moon, Sun,
  LogOut, Pencil, Trash2, Check,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { getTasks, createTask, updateTask, deleteTask } from '../api/tasks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter,
} from '@/components/ui/sheet'
import SegmentedControl from '../components/SegmentedControl'

const EASE = [0.16, 1, 0.3, 1]
const SPRING = { type: 'spring', stiffness: 500, damping: 34 }

const EMPTY_FORM = { title: '', description: '', status: 'pending', due_date: '' }

const QUOTES = [
  "The secret of getting ahead is getting started.",
  "Focus on being productive instead of busy.",
  "Small progress is still progress.",
  "Done is better than perfect.",
  "One task at a time.",
]

const STATUS_LABEL = { pending: 'Pending', in_progress: 'In Progress', completed: 'Completed' }
const STATUS_COLOR_VAR = { pending: 'var(--pending)', in_progress: 'var(--progress)', completed: 'var(--completed)' }

const FILTERS = [
  { key: 'all', label: 'All', icon: LayoutGrid },
  { key: 'pending', label: 'Pending', icon: Clock },
  { key: 'in_progress', label: 'In Progress', icon: Zap },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
]

function useCountUp(target, duration = 600) {
  const [value, setValue] = useState(target)
  const prevRef = useRef(target)

  useEffect(() => {
    const from = prevRef.current
    const to = target
    if (from === to) return undefined
    let start
    let raf
    function tick(ts) {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setValue(Math.round(from + (to - from) * eased))
      if (progress < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        prevRef.current = to
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return value
}

function TaskRow({ task, onToggleDone, onEdit, onDelete }) {
  const done = task.status === 'completed'
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ duration: 0.25, ease: EASE }}
      className="grouped-row flex items-center gap-3 px-3 py-2.5 sm:px-4"
    >
      <button
        type="button"
        aria-label={done ? 'Mark as not completed' : 'Mark as completed'}
        onClick={() => onToggleDone(task)}
        className="flex items-center justify-center shrink-0 size-11 -m-1.5 rounded-full"
      >
        <motion.span
          whileTap={{ scale: 0.85 }}
          className="flex items-center justify-center size-6 rounded-full border-2"
          style={{
            borderColor: done ? 'var(--completed)' : 'var(--border)',
            background: done ? 'var(--completed)' : 'transparent',
          }}
        >
          <AnimatePresence>
            {done && (
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 24 }}
              >
                <Check className="size-3.5 text-white" strokeWidth={3} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      </button>

      <div className="min-w-0 flex-1">
        <p
          className="text-[15px] font-medium leading-snug truncate transition-colors"
          style={{
            color: done ? 'var(--muted-foreground)' : 'var(--foreground)',
            textDecoration: done ? 'line-through' : 'none',
          }}
        >
          {task.title}
        </p>
        {task.description && (
          <p className="text-[13px] text-muted-foreground truncate mt-0.5">{task.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <span
            className="inline-flex items-center gap-1 text-[11px] font-semibold"
            style={{ color: STATUS_COLOR_VAR[task.status] }}
          >
            <span className="size-1.5 rounded-full" style={{ background: STATUS_COLOR_VAR[task.status] }} />
            {STATUS_LABEL[task.status]}
          </span>
          {task.due_date && (
            <span className="text-[11px] text-muted-foreground">Due {task.due_date.slice(0, 10)}</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label="Edit task" onClick={() => onEdit(task)}>
          <Pencil className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-10 rounded-full text-destructive hover:text-destructive"
          aria-label="Delete task"
          onClick={() => onDelete(task.id)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </motion.div>
  )
}

function StatPill({ label, value, color }) {
  const animated = useCountUp(value)
  return (
    <div className="flex flex-col items-center gap-0.5 px-3">
      <span className="text-[20px] font-bold tabular-nums" style={{ color }}>{animated}</span>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  )
}

function Dashboard() {
  const { token, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sheetOpen, setSheetOpen] = useState(false)

  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)])

  const fetchTasks = useCallback(async () => {
    try {
      const res = await getTasks(token)
      setTasks(res.data.tasks)
    } catch {
      setError('Failed to load tasks.')
    }
  }, [token])

  useEffect(() => {
    if (!token) { navigate('/'); return }
    fetchTasks()
  }, [token, navigate, fetchTasks])

  function openNewTaskSheet() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setSheetOpen(true)
  }

  function handleEdit(task) {
    setEditingId(task.id)
    setForm({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'pending',
      due_date: task.due_date ? task.due_date.slice(0, 10) : '',
    })
    setSheetOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      if (editingId) {
        const res = await updateTask(token, editingId, form)
        setTasks(prev => prev.map(t => t.id === editingId ? res.data.task : t))
      } else {
        const res = await createTask(token, form)
        setTasks(prev => [...prev, res.data.task])
      }
      setForm(EMPTY_FORM)
      setEditingId(null)
      setSheetOpen(false)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save task.')
    }
  }

  async function handleDelete(id) {
    setError('')
    try {
      await deleteTask(token, id)
      setTasks(prev => prev.filter(t => t.id !== id))
    } catch {
      setError('Failed to delete task.')
    }
  }

  async function handleToggleDone(task) {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed'
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: nextStatus } : t))
    try {
      const res = await updateTask(token, task.id, { ...task, status: nextStatus })
      setTasks(prev => prev.map(t => t.id === task.id ? res.data.task : t))
    } catch {
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: task.status } : t))
      setError('Failed to update task.')
    }
  }

  function handleLogout() {
    logout()
    navigate('/')
  }

  const searched = tasks.filter(t => (t.title || '').toLowerCase().includes(searchQuery.toLowerCase()))
  const pendingCount = tasks.filter(t => t.status === 'pending').length
  const inProgressCount = tasks.filter(t => t.status === 'in_progress').length
  const completedCount = tasks.filter(t => t.status === 'completed').length
  const total = tasks.length
  const progressPct = total ? Math.round((completedCount / total) * 100) : 0
  const circumference = 2 * Math.PI * 18

  const GROUP_ORDER = statusFilter === 'all'
    ? ['pending', 'in_progress', 'completed']
    : [statusFilter]

  const groups = GROUP_ORDER.map(status => ({
    status,
    items: searched.filter(t => t.status === status),
  }))

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 shrink-0 border-r border-sidebar-border bg-sidebar p-4 sticky top-0 h-screen">
        <div className="flex items-center gap-2.5 px-2 mb-6">
          <span className="flex items-center justify-center size-8 rounded-xl bg-primary text-primary-foreground font-bold text-sm">T</span>
          <span className="font-bold text-[15px]">TaskManager</span>
        </div>
        <nav className="flex flex-col gap-1 flex-1">
          {FILTERS.map(f => {
            const Icon = f.icon
            const active = statusFilter === f.key
            return (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className="nav-link relative flex items-center gap-2.5 h-11 px-3 rounded-xl text-[14px] font-medium transition-colors"
                style={{ color: active ? 'var(--primary)' : 'var(--muted-foreground)' }}
              >
                {active && <motion.span layoutId="sidebar-pill" className="nav-pill" transition={SPRING} />}
                <Icon className="size-[18px] relative z-10" strokeWidth={2.2} />
                <span className="relative z-10">{f.label}</span>
              </button>
            )
          })}
        </nav>
        <div className="flex flex-col gap-1">
          <Button variant="ghost" className="justify-start h-10 px-3" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </Button>
          <Button variant="ghost" className="justify-start h-10 px-3 text-destructive hover:text-destructive" onClick={handleLogout}>
            <LogOut className="size-4" />
            Log Out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 pb-28 md:pb-10">
        <header className="px-4 pt-6 pb-3 sm:px-6 md:px-8 md:pt-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[32px] font-bold tracking-tight leading-none">Tasks</h1>
              <p className="text-[13px] text-muted-foreground mt-1.5 flex items-center gap-1.5">
                <span className="live-dot text-[var(--completed)]" />
                &ldquo;{quote}&rdquo;
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden size-11 rounded-full"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </Button>
          </div>

          <div className="relative mt-4">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search tasks"
              className="h-11 pl-10 rounded-2xl bg-muted border-none text-[15px]"
            />
          </div>
        </header>

        {error && (
          <p className="mx-4 sm:mx-6 md:mx-8 mb-3 text-sm text-destructive">{error}</p>
        )}

        {/* Summary strip */}
        <section className="px-4 sm:px-6 md:px-8 mb-5">
          <div className="grouped-list flex items-center gap-4 px-4 py-3.5">
            <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0 -rotate-90">
              <circle cx="24" cy="24" r="18" fill="none" stroke="var(--border)" strokeWidth="6" />
              <motion.circle
                cx="24" cy="24" r="18" fill="none" stroke="var(--completed)" strokeWidth="6" strokeLinecap="round"
                initial={{ strokeDasharray: `0 ${circumference}` }}
                animate={{ strokeDasharray: `${(progressPct / 100) * circumference} ${circumference}` }}
                transition={{ duration: 0.7, ease: EASE }}
              />
            </svg>
            <div className="flex items-center divide-x divide-border flex-1 overflow-x-auto">
              <StatPill label="Total" value={total} color="var(--foreground)" />
              <StatPill label="Pending" value={pendingCount} color="var(--pending)" />
              <StatPill label="In Progress" value={inProgressCount} color="var(--progress)" />
              <StatPill label="Done" value={completedCount} color="var(--completed)" />
            </div>
          </div>
        </section>

        {/* Segmented control (mobile filter; desktop keeps the sidebar too, but this stays handy) */}
        <section className="px-4 sm:px-6 md:px-8 mb-5 md:hidden">
          <SegmentedControl
            options={FILTERS.map(f => ({ key: f.key, label: f.label }))}
            value={statusFilter}
            onChange={setStatusFilter}
          />
        </section>

        {/* Grouped list */}
        <section className="px-4 sm:px-6 md:px-8 space-y-6">
          {groups.map(group => (
            <div key={group.status}>
              <h2 className="px-1 pb-2 text-[12.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                {STATUS_LABEL[group.status]} · {group.items.length}
              </h2>
              <div className="grouped-list">
                <AnimatePresence initial={false}>
                  {group.items.length === 0 ? (
                    <p className="px-4 py-5 text-[13px] text-muted-foreground">Nothing here.</p>
                  ) : (
                    group.items.map(task => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        onToggleDone={handleToggleDone}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          ))}
          {total === 0 && (
            <div className="text-center py-16">
              <p className="text-[17px] font-semibold mb-1">No tasks yet</p>
              <p className="text-[14px] text-muted-foreground">Tap the + button to create your first one.</p>
            </div>
          )}
        </section>
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="tab-bar md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border flex">
        {FILTERS.map(f => {
          const Icon = f.icon
          const active = statusFilter === f.key
          return (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className="relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px]"
              style={{ color: active ? 'var(--primary)' : 'var(--muted-foreground)' }}
            >
              <Icon className="size-[22px]" strokeWidth={2} />
              <span className="text-[10.5px] font-medium">{f.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Floating action button */}
      <motion.button
        type="button"
        onClick={openNewTaskSheet}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        className="fab fixed right-5 bottom-[76px] md:bottom-8 z-40 flex items-center justify-center size-14 rounded-full bg-primary text-primary-foreground"
        aria-label="New task"
      >
        <Plus className="size-6" strokeWidth={2.5} />
      </motion.button>

      {/* New / Edit task sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[88vh] overflow-y-auto pb-[calc(env(safe-area-inset-bottom)+16px)]">
          <SheetHeader>
            <SheetTitle className="text-[18px]">{editingId ? 'Edit Task' : 'New Task'}</SheetTitle>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                required
                className="h-11 rounded-xl"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                  <SelectTrigger className="h-11 rounded-xl w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="due_date">Due date</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={form.due_date}
                  onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
            <SheetFooter className="px-0 pt-2">
              <Button type="submit" className="h-11 rounded-xl text-[15px] font-semibold">
                {editingId ? 'Save Changes' : 'Add Task'}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default Dashboard
