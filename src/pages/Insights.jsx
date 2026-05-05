import { motion } from 'framer-motion'
import Sidebar from '../components/Sidebar'
import { BarChart3, TrendingUp, AlertTriangle, Brain, Target, Zap } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts'

const scoreHistory = [
  { day: 'Mon', score: 62 }, { day: 'Tue', score: 68 }, { day: 'Wed', score: 65 },
  { day: 'Thu', score: 72 }, { day: 'Fri', score: 75 }, { day: 'Sat', score: 71 }, { day: 'Sun', score: 78 }
]

const radarData = [
  { subject: 'Conceptual', A: 85 }, { subject: 'Application', A: 70 },
  { subject: 'Recall', A: 60 }, { subject: 'Reasoning', A: 78 },
  { subject: 'Speed', A: 65 }, { subject: 'Accuracy', A: 82 }
]

const weakAreas = [
  { topic: 'Overfitting vs Underfitting', severity: 'high', score: 35 },
  { topic: 'Gradient Vanishing', severity: 'medium', score: 52 },
  { topic: 'Regularization Types', severity: 'medium', score: 58 },
  { topic: 'Backpropagation Math', severity: 'low', score: 68 },
]

const patterns = [
  { label: 'Best Time', value: 'Afternoons', icon: '☀️' },
  { label: 'Avg Session', value: '28 min', icon: '⏱️' },
  { label: 'Streak', value: '7 days', icon: '🔥' },
  { label: 'Topics Covered', value: '12', icon: '📚' },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass rounded-lg px-3 py-2 text-xs" style={{ border: '1px solid rgba(167,139,250,0.3)' }}>
      <p className="text-slate-400">{label}</p>
      <p className="font-bold gradient-text">{payload[0].value}%</p>
    </div>
  )
}

export default function Insights() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex h-screen bg-bg overflow-hidden">
      <Sidebar />

      <main className="flex-1 overflow-y-auto p-8 relative">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(245,158,11,0.04) 0%, transparent 50%)' }} />

        <div className="relative z-10 max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#F59E0B,#F472B6)' }}>
              <BarChart3 size={18} color="white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'Outfit' }}>Learning Insights</h1>
              <p className="text-xs text-slate-400">Your learning analytics and improvement trends</p>
            </div>
          </div>

          {/* Learning Patterns */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            {patterns.map((p, i) => (
              <motion.div key={p.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-4 text-center" style={{ border: '1px solid rgba(167,139,250,0.1)' }}>
                <span className="text-2xl">{p.icon}</span>
                <p className="text-lg font-bold text-white mt-2" style={{ fontFamily: 'Outfit' }}>{p.value}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{p.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            {/* Score Trend */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="glass rounded-2xl p-6" style={{ border: '1px solid rgba(167,139,250,0.1)' }}>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={14} className="text-teal-400" />
                <h3 className="text-sm font-semibold text-white">Score Trend</h3>
                <span className="ml-auto text-[10px] text-teal-400 font-medium">+16 pts this week</span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={scoreHistory}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#A78BFA" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[50, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="score" stroke="#A78BFA" strokeWidth={2} fill="url(#areaGrad)" dot={{ fill: '#A78BFA', r: 4, strokeWidth: 2, stroke: '#020617' }} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Skills Radar */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="glass rounded-2xl p-6" style={{ border: '1px solid rgba(167,139,250,0.1)' }}>
              <div className="flex items-center gap-2 mb-4">
                <Brain size={14} className="text-violet-400" />
                <h3 className="text-sm font-semibold text-white">Skill Distribution</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar dataKey="A" stroke="#A78BFA" fill="#A78BFA" fillOpacity={0.15} strokeWidth={2} dot={{ fill: '#A78BFA', r: 3 }} />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Weak Areas */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="glass rounded-2xl p-6" style={{ border: '1px solid rgba(167,139,250,0.1)' }}>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={14} className="text-amber-400" />
              <h3 className="text-sm font-semibold text-white">Weak Areas to Improve</h3>
            </div>
            <div className="flex flex-col gap-3">
              {weakAreas.map((w, i) => {
                const color = w.severity === 'high' ? '#ef4444' : w.severity === 'medium' ? '#F59E0B' : '#14B8A6'
                return (
                  <motion.div key={w.topic} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="flex items-center gap-4 px-4 py-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                    <span className="text-sm text-slate-300 flex-1">{w.topic}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md"
                      style={{ background: `${color}18`, color }}>{w.severity}</span>
                    <div className="w-24 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${w.score}%`, background: color }} />
                    </div>
                    <span className="text-xs font-bold text-slate-400 w-8 text-right">{w.score}%</span>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </main>
    </motion.div>
  )
}
