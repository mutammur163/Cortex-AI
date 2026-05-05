import { useState } from 'react'
import { motion } from 'framer-motion'
import Sidebar from '../components/Sidebar'
import RightPanel from '../components/RightPanel'
import QuizSection from '../components/QuizSection'
import { Dumbbell, Sparkles, BookOpen, Code, FlaskConical, Globe } from 'lucide-react'

const topics = [
  { id: 1, name: 'Neural Networks', icon: BookOpen, color: '#A78BFA', count: 8 },
  { id: 2, name: 'Algorithms', icon: Code, color: '#F472B6', count: 12 },
  { id: 3, name: 'Data Structures', icon: FlaskConical, color: '#14B8A6', count: 10 },
  { id: 4, name: 'Web Development', icon: Globe, color: '#F59E0B', count: 6 },
]

export default function Practice() {
  const [selected, setSelected] = useState(null)
  const [quizStarted, setQuizStarted] = useState(false)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex h-screen bg-bg overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col h-full min-w-0 relative">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(20,184,166,0.04) 0%, transparent 50%)' }} />

        {!quizStarted ? (
          <div className="flex-1 overflow-y-auto p-8 relative z-10">
            {/* Header */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)' }}>
                <Dumbbell size={18} color="white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'Outfit' }}>Practice Mode</h1>
                <p className="text-xs text-slate-400">Select a topic to generate targeted quizzes</p>
              </div>
            </div>

            {/* Topic Grid */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {topics.map((t, i) => {
                const Icon = t.icon
                const active = selected?.id === t.id
                return (
                  <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => setSelected(t)}
                    className="glass rounded-2xl p-5 cursor-pointer transition-all group"
                    style={{
                      border: active ? `1px solid ${t.color}60` : '1px solid rgba(167,139,250,0.1)',
                      background: active ? `linear-gradient(135deg,${t.color}15,${t.color}08)` : undefined,
                      boxShadow: active ? `0 0 30px ${t.color}15` : undefined,
                    }}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: `${t.color}18`, border: `1px solid ${t.color}30` }}>
                        <Icon size={18} style={{ color: t.color }} />
                      </div>
                      <span className="text-[10px] font-medium px-2 py-1 rounded-md"
                        style={{ background: `${t.color}15`, color: t.color }}>
                        {t.count} questions
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{t.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">Test your knowledge with AI-generated questions</p>
                  </motion.div>
                )
              })}
            </div>

            {/* Start Button */}
            {selected && (
              <motion.button initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => setQuizStarted(true)}
                className="w-full py-3.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)', boxShadow: '0 8px 24px rgba(167,139,250,0.3)' }}>
                <Sparkles size={15} /> Generate Quiz on {selected.name}
              </motion.button>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-hidden p-6 relative z-10">
            <QuizSection onSubmit={() => { setQuizStarted(false); setSelected(null) }} />
          </div>
        )}
      </main>

      <RightPanel />
    </motion.div>
  )
}
