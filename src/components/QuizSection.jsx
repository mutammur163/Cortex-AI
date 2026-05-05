import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, Circle, Zap, ChevronRight, Brain, Loader2, MessageSquare } from 'lucide-react'
import Card from './layout/Card'
import CognitiveResultCard from './CognitiveResultCard'
import { api } from '../lib/api'
import { useCognitive } from '../context/CognitiveContext'

function getGuestUserId() {
  const key = 'cortex_guest_user_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}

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

// ── Explanation input shown after wrong answers ───────────────────────────────
function ExplanationStep({ question, onSubmit, isLoading }) {
  const [explanation, setExplanation] = useState('')

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4 rounded-xl p-4"
      style={{
        background: 'linear-gradient(135deg,rgba(167,139,250,0.06),rgba(244,114,182,0.04))',
        border: '1px solid rgba(167,139,250,0.15)',
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}
        >
          <Brain size={12} color="white" />
        </div>
        <p className="text-xs font-bold text-violet-300">Explain your reasoning</p>
      </div>
      <p className="text-[11px] text-slate-400 mb-3 leading-snug">
        Before I analyse your thinking, explain <em>why</em> you chose that answer.
        This helps identify the exact gap in your understanding.
      </p>
      <textarea
        value={explanation}
        onChange={e => setExplanation(e.target.value)}
        placeholder="I chose this because..."
        rows={3}
        className="w-full bg-transparent text-sm text-white placeholder-slate-600 resize-none focus:outline-none px-3 py-2 rounded-lg"
        style={{ border: '1px solid rgba(167,139,250,0.15)', background: 'rgba(255,255,255,0.02)' }}
      />
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => explanation.trim().length > 3 && onSubmit(explanation)}
        disabled={explanation.trim().length <= 3 || isLoading}
        className="mt-3 w-full h-9 rounded-xl font-semibold text-xs text-white flex items-center justify-center gap-2 transition-all"
        style={{
          background: explanation.trim().length > 3 && !isLoading
            ? 'linear-gradient(135deg,#A78BFA,#F472B6)'
            : 'rgba(100,100,120,0.2)',
          opacity: explanation.trim().length > 3 && !isLoading ? 1 : 0.5,
        }}
      >
        {isLoading ? (
          <><Loader2 size={13} className="animate-spin" /> Analysing…</>
        ) : (
          <><MessageSquare size={13} /> Analyse My Reasoning</>
        )}
      </motion.button>
    </motion.div>
  )
}

// ── Main QuizSection ──────────────────────────────────────────────────────────
export default function QuizSection({ onSubmit, quiz }) {
  const [answers, setAnswers] = useState({})
  const [confidence, setConfidence] = useState(60)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  // Cognitive state: { [questionId]: { state: 'idle'|'explaining'|'loading'|'done', result: null|{...} } }
  const [cognitiveStates, setCognitiveStates] = useState({})

  const userId = getGuestUserId()
  const { pushCognitiveResult } = useCognitive()
  const questions = Array.isArray(quiz?.questions) && quiz.questions.length
    ? quiz.questions
    : QUIZ_DATA

  // Derive confidence level (1-5) from slider value (0-100)
  const confidenceLevel = Math.max(1, Math.min(5, Math.round((confidence / 100) * 4) + 1))

  const handleSubmit = () => {
    let correct = 0
    questions.forEach(q => {
      if (q.type === 'mcq' && answers[q.id] === q.correct) correct++
      if (q.type === 'text' && answers[q.id]?.length > 10) correct++
    })
    const nonSlider = questions.filter(q => q.type !== 'slider').length || 1
    const s = Math.round((correct / nonSlider) * 100)
    setScore(s)
    setSubmitted(true)

    // Initialise cognitive state for wrong MCQ answers
    const initialCog = {}
    questions.forEach(q => {
      if (q.type === 'mcq' && answers[q.id] !== q.correct) {
        initialCog[q.id] = { state: 'explaining', result: null }
      }
    })
    setCognitiveStates(initialCog)

    // If no wrong answers, auto-complete after short delay
    if (Object.keys(initialCog).length === 0) {
      setTimeout(() => onSubmit({ score: s, confidence }), 1500)
    }
  }

  const handleExplanationSubmit = async (questionId, explanation) => {
    // Set loading state
    setCognitiveStates(prev => ({
      ...prev,
      [questionId]: { ...prev[questionId], state: 'loading' },
    }))

    const q = questions.find(x => x.id === questionId)
    const topic = quiz?.topic || 'General Learning'
    const correctAnswerText = q?.options?.[q.correct] ?? q?.correct_answer ?? 'correct answer'
    const studentAnswerText = q?.options?.[answers[q.id]] ?? answers[q.id] ?? 'unknown'

    try {
      const result = await api.cognitiveAnalyze({
        userId,
        topic,
        question: q.question,
        correctAnswer: correctAnswerText,
        studentAnswer: studentAnswerText,
        studentExplanation: explanation,
        confidence: confidenceLevel,
        previousCortexScore: null,
      })

      setCognitiveStates(prev => ({
        ...prev,
        [questionId]: { state: 'done', result },
      }))
      pushCognitiveResult(result)
    } catch (err) {
      // Fallback result on AI error
      const fallback = {
        error_type: 'Shallow Understanding',
        reason: 'Could not fully analyse response. Review the concept carefully.',
        confidence_issue: false,
        is_correct: false,
        clarity: 5, clarity_reason: 'Unable to evaluate.',
        accuracy: 5, accuracy_reason: 'Unable to evaluate.',
        depth: 5, depth_reason: 'Unable to evaluate.',
        teaching_mode: 'Simple',
        teaching_explanation: 'Review the concept and try again with a clear, step-by-step approach.',
        cortex_score: 30,
        score_breakdown: { accuracy: 0, explanation: 15, consistency: 10, confidence: 5 },
        improvement: null,
        error_frequency: 1,
        insights: [],
      }
      setCognitiveStates(prev => ({
        ...prev,
        [questionId]: { state: 'done', result: fallback },
      }))
      pushCognitiveResult(fallback)
    }
  }

  // Check if all cognitive analyses are complete
  const allCogDone = submitted && Object.values(cognitiveStates).every(s => s.state === 'done')
  const hasCognitiveQuestions = Object.keys(cognitiveStates).length > 0

  const allAnswered = questions.every(q =>
    q.type === 'slider' ? true : q.type === 'mcq' ? answers[q.id] !== undefined : (answers[q.id]?.length || 0) > 3
  )

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div className="flex items-center gap-3 pb-4 border-b border-[rgba(167,139,250,0.1)] shrink-0">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg,#F59E0B,#F472B6)' }}>
          <Zap size={16} color="white" />
        </div>
        <div>
          <h3 className="font-semibold text-white text-base" style={{ fontFamily: 'Outfit' }}>Quiz Generated</h3>
          <p className="text-xs text-amber-400 mt-0.5">
            {quiz?.topic ? `Topic: ${quiz.topic} • ` : ''}Based on your conversation • {questions.length} questions
          </p>
        </div>
      </div>

      {questions.map((q, i) => {
        const cogState = cognitiveStates[q.id]
        const isWrong = submitted && q.type === 'mcq' && answers[q.id] !== q.correct

        return (
          <motion.div key={q.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
            <Card>
              <div className="flex gap-2 mb-3">
                <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>{i + 1}</span>
                <p className="text-sm text-slate-200 leading-relaxed">{q.question}</p>
              </div>

              {q.type === 'mcq' && (
                <div className="flex flex-col gap-2 pl-7">
                  {q.options.map((opt, idx) => {
                    const sel = answers[q.id] === idx
                    const isCorrectOpt = submitted && idx === q.correct
                    const isWrongSel = submitted && sel && idx !== q.correct
                    return (
                      <button key={idx}
                        onClick={() => !submitted && setAnswers(p => ({ ...p, [q.id]: idx }))}
                        className="text-left text-xs px-3 py-2.5 rounded-lg flex items-center gap-2 transition-all"
                        style={{
                          background: isCorrectOpt
                            ? 'rgba(20,184,166,0.15)'
                            : isWrongSel
                              ? 'rgba(244,114,182,0.12)'
                              : sel
                                ? 'linear-gradient(135deg,rgba(167,139,250,0.2),rgba(244,114,182,0.15))'
                                : 'rgba(255,255,255,0.03)',
                          border: isCorrectOpt
                            ? '1px solid rgba(20,184,166,0.4)'
                            : isWrongSel
                              ? '1px solid rgba(244,114,182,0.35)'
                              : sel
                                ? '1px solid rgba(167,139,250,0.4)'
                                : '1px solid rgba(255,255,255,0.06)',
                          color: isCorrectOpt ? '#14B8A6' : isWrongSel ? '#F472B6' : sel ? '#A78BFA' : '#94a3b8',
                        }}>
                        {isCorrectOpt ? <CheckCircle size={13} className="text-teal-400 shrink-0" />
                          : sel ? <Circle size={13} className="shrink-0" style={{ color: isWrongSel ? '#F472B6' : '#A78BFA' }} />
                            : <Circle size={13} className="text-slate-600 shrink-0" />}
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

              {q.type === 'slider' && (
                <div className="pl-7">
                  <ConfidenceSlider value={confidence} onChange={setConfidence} />
                </div>
              )}

              {/* ── Cognitive flow for wrong MCQ answers ── */}
              <AnimatePresence>
                {isWrong && cogState?.state === 'explaining' && (
                  <ExplanationStep
                    question={q}
                    isLoading={false}
                    onSubmit={(explanation) => handleExplanationSubmit(q.id, explanation)}
                  />
                )}
                {isWrong && cogState?.state === 'loading' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 flex items-center gap-3 px-4 py-3 rounded-xl"
                    style={{
                      background: 'rgba(167,139,250,0.06)',
                      border: '1px solid rgba(167,139,250,0.12)',
                    }}
                  >
                    <Loader2 size={16} className="animate-spin text-violet-400" />
                    <p className="text-xs text-slate-400">Cortex is analysing your thinking…</p>
                  </motion.div>
                )}
                {isWrong && cogState?.state === 'done' && cogState.result && (
                  <CognitiveResultCard result={cogState.result} questionIndex={i + 1} />
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        )
      })}

      {!submitted ? (
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSubmit} disabled={!allAnswered}
          className="w-full h-11 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 shrink-0"
          style={{
            background: allAnswered ? 'linear-gradient(135deg,#A78BFA,#F472B6)' : 'rgba(100,100,120,0.2)',
            opacity: allAnswered ? 1 : 0.5,
            boxShadow: allAnswered ? '0 8px 24px rgba(167,139,250,0.3)' : 'none',
          }}>
          <Zap size={15} /> Submit Quiz <ChevronRight size={15} />
        </motion.button>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="shrink-0">
          <Card className="text-center">
            <p className="text-3xl font-bold gradient-text">{score}%</p>
            <p className="text-sm text-slate-400 mt-1">
              {hasCognitiveQuestions
                ? allCogDone
                  ? 'Cognitive analysis complete! Review your feedback above. ✨'
                  : 'Answer the explanation prompts above to get your cognitive analysis…'
                : 'Perfect score! Building your roadmap… ✨'}
            </p>
            {allCogDone && hasCognitiveQuestions && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSubmit({ score, confidence })}
                className="mt-4 w-full h-9 rounded-xl font-semibold text-xs text-white flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}
              >
                Continue Learning <ChevronRight size={13} />
              </motion.button>
            )}
          </Card>
        </motion.div>
      )}
    </motion.div>
  )
}
