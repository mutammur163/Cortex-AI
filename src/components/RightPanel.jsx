import { motion } from 'framer-motion'
import { Zap, AlertTriangle, Target, ArrowRight, TrendingUp } from 'lucide-react'

function ScoreRing({ score = 78 }) {
  const radius = 40, circ = 2 * Math.PI * radius
  const offset = circ - (score / 100) * circ
  return (
    <div className="relative w-28 h-28 mx-auto">
      <svg width="112" height="112" viewBox="0 0 112 112" className="transform -rotate-90">
        <circle cx="56" cy="56" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle cx="56" cy="56" r={radius} fill="none" stroke="url(#scoreGrad)" strokeWidth="8"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          className="score-ring" style={{ '--target-offset': offset }} />
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white">{score}</span>
        <span className="text-[9px] text-slate-400 uppercase tracking-wider">Score</span>
      </div>
    </div>
  )
}

const breakdownItems = [
  { label: 'Conceptual', value: 85, color: '#A78BFA' },
  { label: 'Application', value: 70, color: '#F472B6' },
  { label: 'Recall', value: 60, color: '#14B8A6' },
  { label: 'Reasoning', value: 78, color: '#F59E0B' },
]

const misconceptions = [
  'Confusing correlation with causation in ML models',
  'Overfitting vs underfitting trade-offs',
]

export default function RightPanel() {
  return (
    <motion.aside initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5 }}
      className="hidden xl:flex h-full shrink-0 glass-strong border-l border-[rgba(167,139,250,0.12)] flex-col overflow-y-auto"
      style={{ width: 360, minWidth: 360 }}>

      {/* Cortex Score */}
      <div className="p-6 border-b border-[rgba(167,139,250,0.1)]">
        <div className="flex items-center gap-2 mb-4">
          <Zap size={14} className="text-amber-400" />
          <h3 className="text-sm font-semibold text-white">Cortex Score</h3>
          <span className="ml-auto text-[10px] text-teal-400 font-medium flex items-center gap-1">
            <TrendingUp size={10} /> +5 this week
          </span>
        </div>
        <ScoreRing score={78} />
      </div>

      {/* Breakdown */}
      <div className="p-6 border-b border-[rgba(167,139,250,0.1)]">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Score Breakdown</h4>
        <div className="flex flex-col gap-3">
          {breakdownItems.map(item => (
            <div key={item.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">{item.label}</span>
                <span className="font-semibold" style={{ color: item.color }}>{item.value}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${item.value}%` }}
                  transition={{ delay: 0.5, duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full" style={{ background: item.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Misconceptions */}
      <div className="p-6 border-b border-[rgba(167,139,250,0.1)]">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={13} className="text-amber-400" />
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Misconception Memory</h4>
        </div>
        <div className="flex flex-col gap-2">
          {misconceptions.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + i * 0.15 }}
              className="text-xs text-slate-400 px-3 py-2.5 rounded-lg flex items-start gap-2"
              style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
              <span className="text-amber-400 shrink-0 mt-0.5">⚠</span>
              {m}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Focus Area */}
      <div className="p-6 border-b border-[rgba(167,139,250,0.1)]">
        <div className="flex items-center gap-2 mb-3">
          <Target size={13} className="text-pink-400" />
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Focus Area</h4>
        </div>
        <div className="rounded-xl p-3" style={{ background: 'linear-gradient(135deg,rgba(244,114,182,0.1),rgba(167,139,250,0.08))', border: '1px solid rgba(244,114,182,0.2)' }}>
          <p className="text-sm font-medium text-pink-300">Model Evaluation</p>
          <p className="text-xs text-slate-500 mt-1">Understanding when and how to validate model performance</p>
        </div>
      </div>

      {/* Next Action */}
      <div className="p-6 mt-auto">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Next Action</h4>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white transition-all"
          style={{ background: 'linear-gradient(135deg,rgba(20,184,166,0.2),rgba(167,139,250,0.15))', border: '1px solid rgba(20,184,166,0.3)' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)' }}>
            <ArrowRight size={14} color="white" />
          </div>
          <div className="text-left">
            <p className="text-teal-300 font-semibold text-xs">Practice Problems</p>
            <p className="text-[10px] text-slate-500">5 exercises on weak areas</p>
          </div>
        </motion.button>
      </div>
    </motion.aside>
  )
}
