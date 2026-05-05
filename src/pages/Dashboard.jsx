import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import AppShell from '../components/layout/AppShell'
import ChatSection from '../components/ChatSection'
import QuizSection from '../components/QuizSection'
import RoadmapSection from '../components/RoadmapSection'
import { api } from '../lib/api'
import { loadChatHistory } from '../lib/chatStore'

export default function Dashboard() {
  const [phase, setPhase] = useState('chat')
  const [quizResult, setQuizResult] = useState(null)
  const [quiz, setQuiz] = useState(null)

  const handleGenerateQuiz = async () => {
    const userId = localStorage.getItem('cortex_guest_user_id')
    const history = userId ? loadChatHistory(userId) : []
    try {
      const data = await api.generateQuiz(history, 5, userId)
      setQuiz(data)
    } catch {
      setQuiz(null)
    }
    setPhase('quiz')
  }
  const handleQuizSubmit = (result) => {
    setQuizResult(result)
    setTimeout(() => setPhase('roadmap'), 500)
  }

  return (
    <AppShell>
      {/* Chat phase — fills the entire center column */}
      {phase === 'chat' && (
        <div className="flex-1 flex flex-col h-full">
          <ChatSection onGenerateQuiz={handleGenerateQuiz} />
        </div>
      )}

      {/* Quiz / Roadmap phases — scrollable content area */}
      <AnimatePresence mode="wait">
        {phase === 'quiz' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="flex-1 overflow-y-auto px-6 py-8"
          >
            <div className="max-w-2xl mx-auto">
              <QuizSection onSubmit={handleQuizSubmit} quiz={quiz} />
            </div>
          </motion.div>
        )}
        {phase === 'roadmap' && (
          <motion.div
            key="roadmap"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="flex-1 overflow-y-auto px-6 py-8"
          >
            <div className="max-w-2xl mx-auto">
              <RoadmapSection quizResult={quizResult} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  )
}
