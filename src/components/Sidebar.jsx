import { motion } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { Brain, Home, LayoutDashboard, Dumbbell, BarChart3, History, Zap, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const navItems = [
  { icon: Home, label: 'Home', path: '/home' },
  { icon: LayoutDashboard, label: 'AI Chat', path: '/dashboard' },
  { icon: Dumbbell, label: 'Practice', path: '/practice' },
  { icon: BarChart3, label: 'Insights', path: '/insights' },
  { icon: History, label: 'History', path: '/history' },
]

/* Sidebar width token — 260px */
const SIDEBAR_W = 260

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <motion.aside
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col h-full shrink-0 glass-strong border-r border-[rgba(167,139,250,0.12)]"
      style={{ width: SIDEBAR_W, minWidth: SIDEBAR_W }}
    >
      {/* ── Logo ── */}
      <div
        className="flex items-center gap-3 px-5 py-5 border-b border-[rgba(167,139,250,0.1)] cursor-pointer"
        onClick={() => navigate('/home')}
      >
        <div className="relative shrink-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}
          >
            <Brain size={18} color="white" />
          </div>
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-teal-400 border-2 border-[#111827]" />
        </div>
        <div>
          <h2
            className="font-bold text-white text-base leading-none"
            style={{ fontFamily: 'Outfit' }}
          >
            CortexAI
          </h2>
          <p className="text-[10px] text-violet-400 font-medium tracking-widest uppercase mt-0.5">
            Learning OS
          </p>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-6 flex flex-col gap-3">
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path
          return (
            <motion.button
              key={label}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(path)}
              className="flex items-center gap-4 px-5 py-3.5 rounded-xl text-left w-full transition-all duration-200 relative"
              style={{
                background: active
                  ? 'linear-gradient(135deg,rgba(167,139,250,0.2),rgba(244,114,182,0.12))'
                  : 'transparent',
                color: active ? '#A78BFA' : '#94a3b8',
                border: active
                  ? '1px solid rgba(167,139,250,0.25)'
                  : '1px solid transparent',
              }}
            >
              {active && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                  style={{ background: 'linear-gradient(#A78BFA,#F472B6)' }}
                />
              )}
              <Icon size={20} />
              <span className="font-medium text-base">{label}</span>
              {label === 'AI Chat' && (
                <span
                  className="ml-auto px-2 py-1 text-[11px] font-bold rounded-md text-white"
                  style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}
                >
                  LIVE
                </span>
              )}
            </motion.button>
          )
        })}
      </nav>

      {/* ── Cortex Score card ── */}
      <div className="px-4 pb-5">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="rounded-xl p-4 relative overflow-hidden cursor-pointer"
          style={{
            background:
              'linear-gradient(135deg,rgba(167,139,250,0.15),rgba(244,114,182,0.1))',
            border: '1px solid rgba(167,139,250,0.2)',
          }}
        >
          <div
            className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-20 pointer-events-none"
            style={{ background: 'radial-gradient(#A78BFA,transparent)' }}
          />
          <div className="flex items-center gap-2 mb-2">
            <Zap size={13} className="text-amber-400" />
            <span className="text-xs font-semibold text-amber-400">Cortex Score</span>
          </div>
          <div className="flex items-end gap-2">
            <span
              className="text-3xl font-bold gradient-text"
              style={{ fontFamily: 'Outfit' }}
            >
              78
            </span>
            <span className="text-slate-400 text-sm mb-0.5">/ 100</span>
          </div>
          <div className="mt-2.5 h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '78%' }}
              transition={{ delay: 0.8, duration: 1.2, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg,#A78BFA,#F472B6)' }}
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-2">+5 pts this week 🚀</p>
        </motion.div>
      </div>
      {/* ── User + Logout ── */}
      <div className="px-4 pb-4">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
            {user?.full_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white truncate">{user?.full_name || 'User'}</p>
            <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout}
            className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors">
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </motion.aside>
  )
}
