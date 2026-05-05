import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import RightPanel from '../components/RightPanel'
import { BookOpen, Dumbbell, BarChart3, ArrowRight, Sparkles, Clock, ChevronRight } from 'lucide-react'

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

const quickActions = [
  { icon: BookOpen, title: 'Continue Learning', desc: 'Resume where you left off with your AI tutor', color: '#A78BFA', gradient: 'linear-gradient(135deg,rgba(167,139,250,0.15),rgba(244,114,182,0.1))', path: '/dashboard', tag: 'Last: Neural Networks' },
  { icon: Dumbbell, title: 'Start Practice', desc: 'Generate topic-specific quizzes to sharpen skills', color: '#14B8A6', gradient: 'linear-gradient(135deg,rgba(20,184,166,0.15),rgba(167,139,250,0.08))', path: '/practice', tag: '12 new questions' },
  { icon: BarChart3, title: 'View Insights', desc: 'Track your learning patterns and improvements', color: '#F59E0B', gradient: 'linear-gradient(135deg,rgba(245,158,11,0.15),rgba(244,114,182,0.08))', path: '/insights', tag: 'Score: 78 (+5)' },
]

const recentTopics = [
  { name: 'Neural Networks', progress: 72, time: '2h ago' },
  { name: 'Gradient Descent', progress: 85, time: 'Yesterday' },
  { name: 'Decision Trees', progress: 45, time: '3 days ago' },
]

export default function Home() {
  const navigate = useNavigate()
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex h-screen bg-bg overflow-hidden">
      <Sidebar />

      <main className="flex-1 overflow-y-auto p-8 relative">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(167,139,250,0.08) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(244,114,182,0.06) 0%, transparent 50%)' }} />

        <div className="relative z-10 max-w-5xl mx-auto">
        {/* Greeting */}
        <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }} className="mb-12">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-violet-300 mb-4">
            <Sparkles size={12} /> Welcome back
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit' }}>
            Good afternoon, <span className="gradient-text">Student</span> 👋
          </motion.h1>
          <motion.p variants={fadeUp} className="text-slate-400">Ready to continue your learning journey? Pick up where you left off.</motion.p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-5 mb-12">
          {quickActions.map((a, i) => {
            const Icon = a.icon
            return (
              <motion.div key={a.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.12 }}
                whileHover={{ y: -6, scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => navigate(a.path)}
                className="glass rounded-2xl p-6 cursor-pointer group relative overflow-hidden"
                style={{ border: `1px solid ${a.color}25` }}>
                <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-10"
                  style={{ background: `radial-gradient(${a.color}, transparent)` }} />
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ background: a.gradient, border: `1px solid ${a.color}30` }}>
                    <Icon size={20} style={{ color: a.color }} />
                  </div>
                  <span className="text-[10px] font-medium px-2 py-1 rounded-md" style={{ background: `${a.color}15`, color: a.color }}>{a.tag}</span>
                </div>
                <h3 className="text-base font-bold text-white mb-1" style={{ fontFamily: 'Outfit' }}>{a.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{a.desc}</p>
                <div className="flex items-center gap-1 mt-4 text-xs font-medium transition-colors" style={{ color: a.color }}>
                  Open <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Recent Topics */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: 'Outfit' }}>Recent Topics</h2>
          <div className="flex flex-col gap-3">
            {recentTopics.map((t, i) => (
              <motion.div key={t.name} whileHover={{ x: 4 }}
                onClick={() => navigate('/dashboard')}
                className="glass rounded-xl px-5 py-4 flex items-center gap-4 cursor-pointer"
                style={{ border: '1px solid rgba(167,139,250,0.1)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'linear-gradient(135deg,rgba(167,139,250,0.15),rgba(244,114,182,0.1))' }}>
                  <BookOpen size={16} className="text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${t.progress}%`, background: 'linear-gradient(90deg,#A78BFA,#F472B6)' }} />
                    </div>
                    <span className="text-[10px] text-slate-500 shrink-0">{t.progress}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-slate-500 shrink-0">
                  <Clock size={10} /> {t.time}
                </div>
                <ChevronRight size={16} className="text-slate-600 shrink-0" />
              </motion.div>
            ))}
          </div>
        </motion.div>
        </div>
      </main>

      <RightPanel />
    </motion.div>
  )
}
