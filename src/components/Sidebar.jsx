import { motion } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { Brain, Home, LayoutDashboard, Dumbbell, BarChart3, History, Zap } from 'lucide-react'

const navItems = [
  { icon: Home, label: 'Home', path: '/home' },
  { icon: LayoutDashboard, label: 'AI Chat', path: '/dashboard' },
  { icon: Dumbbell, label: 'Practice', path: '/practice' },
  { icon: BarChart3, label: 'Insights', path: '/insights' },
  { icon: History, label: 'History', path: '/dashboard' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <motion.aside
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col h-full shrink-0 glass-strong border-r border-[rgba(167,139,250,0.12)]"
      style={{ width: 260, minWidth: 260 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-[rgba(167,139,250,0.1)]">
        <div className="relative">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
            <Brain size={18} color="white" />
          </div>
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-teal-400 border-2 border-[#111827]" />
        </div>
        <div>
          <h1 className="font-display font-bold text-white text-lg leading-none">CortexAI</h1>
          <p className="text-[10px] text-violet-400 font-medium tracking-widest uppercase mt-0.5">Learning OS</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path && label !== 'History'
          return (
            <motion.button
              key={label}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(path)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-left w-full transition-all duration-200 relative group"
              style={{
                background: active ? 'linear-gradient(135deg,rgba(167,139,250,0.2),rgba(244,114,182,0.12))' : 'transparent',
                color: active ? '#A78BFA' : '#94a3b8',
                border: active ? '1px solid rgba(167,139,250,0.25)' : '1px solid transparent',
              }}
            >
              {active && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                  style={{ background: 'linear-gradient(#A78BFA,#F472B6)' }}
                />
              )}
              <Icon size={18} />
              <span className="font-medium text-sm">{label}</span>
              {label === 'AI Chat' && (
                <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-md text-white"
                  style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
                  LIVE
                </span>
              )}
            </motion.button>
          )
        })}
      </nav>

      {/* Bottom card */}
      <div className="px-4 pb-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="rounded-xl p-4 relative overflow-hidden cursor-pointer"
          style={{ background: 'linear-gradient(135deg,rgba(167,139,250,0.15),rgba(244,114,182,0.1))', border:'1px solid rgba(167,139,250,0.2)' }}
        >
          <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-20"
            style={{ background:'radial-gradient(#A78BFA,transparent)' }} />
          <div className="flex items-center gap-2 mb-2">
            <Zap size={14} className="text-amber-400" />
            <span className="text-xs font-semibold text-amber-400">Cortex Score</span>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-display font-bold gradient-text">78</span>
            <span className="text-slate-400 text-sm mb-1">/ 100</span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-slate-800 overflow-hidden">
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
    </motion.aside>
  )
}
