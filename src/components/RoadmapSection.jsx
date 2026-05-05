import { motion } from 'framer-motion'
import { CheckCircle, Circle, ArrowRight, BookOpen, Target, RotateCcw } from 'lucide-react'

const ROADMAP_STEPS = [
  { id: 1, title: 'Review Core Concepts', desc: 'Revisit the foundational principles we discussed', icon: BookOpen, status: 'current' },
  { id: 2, title: 'Practice Problems', desc: 'Solve 5 targeted exercises on weak areas', icon: Target, status: 'upcoming' },
  { id: 3, title: 'Reattempt Quiz', desc: 'Take a refined quiz to measure improvement', icon: RotateCcw, status: 'upcoming' },
  { id: 4, title: 'Deep Dive Session', desc: 'Explore advanced applications of this topic', icon: BookOpen, status: 'upcoming' },
  { id: 5, title: 'Mastery Check', desc: 'Final assessment to confirm understanding', icon: Target, status: 'upcoming' },
]

export default function RoadmapSection({ quizResult }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div className="flex items-center gap-3 pb-2 border-b border-[rgba(167,139,250,0.1)] shrink-0">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)' }}>
          <ArrowRight size={16} color="white" />
        </div>
        <div>
          <h3 className="font-semibold text-white text-sm">Your Learning Roadmap</h3>
          <p className="text-[11px] text-teal-400">Personalized plan based on quiz score: {quizResult?.score ?? 0}%</p>
        </div>
      </div>

      <div className="glass rounded-xl p-4" style={{ border: '1px solid rgba(20,184,166,0.2)' }}>
        <p className="text-sm text-slate-300 leading-relaxed">
          Based on your quiz performance and confidence level, I've created a personalized improvement plan.
          Focus on the steps below — each builds on the previous one. 🎯
        </p>
      </div>

      <div className="relative flex flex-col gap-0">
        {ROADMAP_STEPS.map((step, i) => {
          const Icon = step.icon
          const isCurrent = step.status === 'current'
          const isDone = false
          return (
            <motion.div key={step.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }}
              className="flex gap-4 relative">
              {/* Vertical line */}
              {i < ROADMAP_STEPS.length - 1 && (
                <div className="absolute left-[15px] top-10 w-[2px] h-[calc(100%-8px)]"
                  style={{ background: isCurrent ? 'linear-gradient(180deg,#14B8A6,rgba(20,184,166,0.2))' : 'rgba(255,255,255,0.06)' }} />
              )}
              {/* Node */}
              <div className="shrink-0 z-10">
                {isDone ? (
                  <CheckCircle size={32} className="text-teal-400" />
                ) : isCurrent ? (
                  <div className="w-8 h-8 rounded-full flex items-center justify-center relative"
                    style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)', boxShadow: '0 0 20px rgba(20,184,166,0.4)' }}>
                    <Icon size={14} color="white" />
                    <span className="absolute inset-0 rounded-full pulse-ring" style={{ border: '2px solid rgba(20,184,166,0.4)' }} />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <Circle size={14} className="text-slate-600" />
                  </div>
                )}
              </div>
              {/* Content */}
              <div className="pb-6 flex-1">
                <motion.div whileHover={{ x: 4 }}
                  className="rounded-xl p-3 cursor-pointer transition-all"
                  style={{
                    background: isCurrent ? 'linear-gradient(135deg,rgba(20,184,166,0.12),rgba(167,139,250,0.08))' : 'rgba(255,255,255,0.02)',
                    border: isCurrent ? '1px solid rgba(20,184,166,0.3)' : '1px solid rgba(255,255,255,0.05)'
                  }}>
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm font-semibold ${isCurrent ? 'text-teal-300' : 'text-slate-400'}`}>{step.title}</h4>
                    {isCurrent && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-teal-500/20 text-teal-400 uppercase">Current</span>}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{step.desc}</p>
                </motion.div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        className="rounded-xl p-4 text-center shrink-0"
        style={{ background: 'linear-gradient(135deg,rgba(20,184,166,0.1),rgba(167,139,250,0.08))', border: '1px solid rgba(20,184,166,0.2)' }}>
        <p className="text-sm text-teal-300 font-medium">Estimated mastery in ~3 sessions 🚀</p>
        <p className="text-xs text-slate-500 mt-1">Keep the momentum going!</p>
      </motion.div>
    </motion.div>
  )
}
