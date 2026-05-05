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
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-5 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-[rgba(167,139,250,0.1)] shrink-0">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)' }}>
          <ArrowRight size={18} color="white" />
        </div>
        <div>
          <h3 className="font-semibold text-white text-base" style={{ fontFamily: 'Outfit' }}>Your Learning Roadmap</h3>
          <p className="text-xs text-teal-400 mt-0.5">Personalized plan • Quiz score: {quizResult?.score ?? 0}%</p>
        </div>
      </div>

      {/* Intro */}
      <div className="glass rounded-xl p-4" style={{ border: '1px solid rgba(20,184,166,0.2)' }}>
        <p className="text-sm text-slate-300" style={{ lineHeight: '1.65' }}>
          Based on your quiz performance and confidence level, I've created a personalized improvement plan. Focus on the steps below — each builds on the previous one. 🎯
        </p>
      </div>

      {/* Timeline */}
      <div className="relative flex flex-col gap-0">
        {ROADMAP_STEPS.map((step, i) => {
          const Icon = step.icon
          const isCurrent = step.status === 'current'
          return (
            <motion.div key={step.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }} className="flex gap-4 relative">
              {i < ROADMAP_STEPS.length - 1 && (
                <div className="absolute left-[19px] top-10 w-[2px] h-[calc(100%-8px)]"
                  style={{ background: isCurrent ? 'linear-gradient(180deg,#14B8A6,rgba(20,184,166,0.15))' : 'rgba(255,255,255,0.05)' }} />
              )}
              <div className="shrink-0 z-10">
                {isCurrent ? (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center relative"
                    style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)', boxShadow: '0 0 20px rgba(20,184,166,0.4)' }}>
                    <Icon size={16} color="white" />
                    <span className="absolute inset-0 rounded-full pulse-ring" style={{ border: '2px solid rgba(20,184,166,0.4)' }} />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <Circle size={14} className="text-slate-600" />
                  </div>
                )}
              </div>
              <div className="pb-5 flex-1 min-w-0">
                <motion.div whileHover={{ x: 4 }} className="rounded-xl p-3 cursor-pointer"
                  style={{
                    background: isCurrent ? 'linear-gradient(135deg,rgba(20,184,166,0.12),rgba(167,139,250,0.08))' : 'rgba(255,255,255,0.02)',
                    border: isCurrent ? '1px solid rgba(20,184,166,0.3)' : '1px solid rgba(255,255,255,0.05)'
                  }}>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={`text-sm font-semibold ${isCurrent ? 'text-teal-300' : 'text-slate-400'}`}>{step.title}</h4>
                    {isCurrent && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-teal-500/20 text-teal-400 uppercase">Current</span>}
                  </div>
                  <p className="text-xs text-slate-500" style={{ lineHeight: '1.5' }}>{step.desc}</p>
                </motion.div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Footer */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        className="rounded-xl p-4 text-center shrink-0"
        style={{ background: 'linear-gradient(135deg,rgba(20,184,166,0.1),rgba(167,139,250,0.08))', border: '1px solid rgba(20,184,166,0.2)' }}>
        <p className="text-sm text-teal-300 font-semibold">Estimated mastery in ~3 sessions 🚀</p>
        <p className="text-xs text-slate-500 mt-1">Keep the momentum going!</p>
      </motion.div>
    </motion.div>
  )
}
