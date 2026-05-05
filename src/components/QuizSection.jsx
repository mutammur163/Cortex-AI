import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Circle, Zap, ChevronRight } from 'lucide-react'

const QUIZ_DATA = [
  { id: 1, question: "Which principle allows a system to adapt based on data without explicit programming?", type: "text", hint: "Think about the 'learning' aspect" },
  { id: 2, question: "Overfitting means the model learns training data too well. The primary consequence is:", type: "mcq", options: ["Faster training", "Poor performance on unseen data", "Better accuracy everywhere", "Reduced complexity"], correct: 1 },
  { id: 3, question: "Explain supervised vs unsupervised learning in your own words.", type: "text", hint: "Consider labeled data" },
  { id: 4, question: "A neural network with many hidden layers is called a:", type: "mcq", options: ["Shallow network", "Recurrent network", "Deep network", "Convolutional network"], correct: 2 },
  { id: 5, question: "How confident are you in your understanding?", type: "slider" }
]

function ConfidenceSlider({ value, onChange }) {
  const labels = ['Very Unsure', 'Unsure', 'Neutral', 'Confident', 'Very Confident']
  const colors = ['#ef4444', '#f97316', '#F59E0B', '#14B8A6', '#A78BFA']
  const idx = Math.round((value / 100) * 4)
  return (
    <div>
      <div className="flex justify-between text-[10px] text-slate-500 mb-2">
        <span>Not confident</span>
        <span className="font-semibold" style={{ color: colors[idx] }}>{labels[idx]}</span>
        <span>Very confident</span>
      </div>
      <input type="range" min={0} max={100} value={value} onChange={e => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer"
        style={{ background: `linear-gradient(90deg, ${colors[idx]} ${value}%, rgba(255,255,255,0.1) ${value}%)` }} />
      <p className="text-center text-lg font-bold mt-2" style={{ color: colors[idx] }}>{value}%</p>
    </div>
  )
}

export default function QuizSection({ onSubmit }) {
  const [answers, setAnswers] = useState({})
  const [confidence, setConfidence] = useState(60)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  const handleSubmit = () => {
    let correct = 0
    QUIZ_DATA.forEach(q => {
      if (q.type === 'mcq' && answers[q.id] === q.correct) correct++
      if (q.type === 'text' && answers[q.id]?.length > 10) correct++
    })
    const s = Math.round((correct / (QUIZ_DATA.length - 1)) * 100)
    setScore(s)
    setSubmitted(true)
    setTimeout(() => onSubmit({ score: s, confidence }), 1500)
  }

  const allAnswered = QUIZ_DATA.every(q =>
    q.type === 'slider' ? true : q.type === 'mcq' ? answers[q.id] !== undefined : (answers[q.id]?.length || 0) > 3
  )

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div className="flex items-center gap-3 pb-2 border-b border-[rgba(167,139,250,0.1)] shrink-0">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#F59E0B,#F472B6)' }}>
          <Zap size={16} color="white" />
        </div>
        <div>
          <h3 className="font-semibold text-white text-sm">Quiz Generated</h3>
          <p className="text-[11px] text-amber-400">Based on your conversation • {QUIZ_DATA.length} questions</p>
        </div>
      </div>

      {QUIZ_DATA.map((q, i) => (
        <motion.div key={q.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
          className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(167,139,250,0.1)' }}>
          <div className="flex gap-2 mb-3">
            <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
              style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>{i + 1}</span>
            <p className="text-sm text-slate-200 leading-relaxed">{q.question}</p>
          </div>
          {q.type === 'mcq' && (
            <div className="flex flex-col gap-2 pl-7">
              {q.options.map((opt, idx) => {
                const sel = answers[q.id] === idx
                return (
                  <button key={idx} onClick={() => !submitted && setAnswers(p => ({ ...p, [q.id]: idx }))}
                    className="text-left text-xs px-3 py-2.5 rounded-lg flex items-center gap-2 transition-all"
                    style={{ background: sel ? 'linear-gradient(135deg,rgba(167,139,250,0.2),rgba(244,114,182,0.15))' : 'rgba(255,255,255,0.03)',
                      border: sel ? '1px solid rgba(167,139,250,0.4)' : '1px solid rgba(255,255,255,0.06)', color: sel ? '#A78BFA' : '#94a3b8' }}>
                    {sel ? <CheckCircle size={13} className="text-violet-400 shrink-0" /> : <Circle size={13} className="text-slate-600 shrink-0" />}
                    {opt}
                  </button>
                )
              })}
            </div>
          )}
          {q.type === 'text' && (
            <div className="pl-7">
              {q.hint && <p className="text-[11px] text-slate-500 mb-2 italic">💡 {q.hint}</p>}
              <textarea value={answers[q.id] || ''} onChange={e => setAnswers(p => ({ ...p, [q.id]: e.target.value }))}
                placeholder="Type your answer…" rows={2} disabled={submitted}
                className="w-full bg-transparent text-sm text-white placeholder-slate-600 resize-none focus:outline-none px-3 py-2 rounded-lg"
                style={{ border: '1px solid rgba(167,139,250,0.15)', background: 'rgba(255,255,255,0.02)' }} />
            </div>
          )}
          {q.type === 'slider' && <div className="pl-7"><ConfidenceSlider value={confidence} onChange={setConfidence} /></div>}
        </motion.div>
      ))}

      {!submitted ? (
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSubmit} disabled={!allAnswered}
          className="w-full py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 shrink-0"
          style={{ background: allAnswered ? 'linear-gradient(135deg,#A78BFA,#F472B6)' : 'rgba(100,100,120,0.2)',
            opacity: allAnswered ? 1 : 0.5, boxShadow: allAnswered ? '0 8px 24px rgba(167,139,250,0.3)' : 'none' }}>
          <Zap size={15} /> Submit Quiz <ChevronRight size={15} />
        </motion.button>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="text-center py-4 rounded-xl shrink-0"
          style={{ background: 'linear-gradient(135deg,rgba(167,139,250,0.15),rgba(20,184,166,0.1))', border: '1px solid rgba(167,139,250,0.2)' }}>
          <p className="text-3xl font-bold gradient-text">{score}%</p>
          <p className="text-sm text-slate-400 mt-1">Building your roadmap… ✨</p>
        </motion.div>
      )}
    </motion.div>
  )
}
