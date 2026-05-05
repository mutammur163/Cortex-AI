import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '../components/Sidebar'
import ChatSection from '../components/ChatSection'
import QuizSection from '../components/QuizSection'
import RoadmapSection from '../components/RoadmapSection'
import RightPanel from '../components/RightPanel'

export default function Dashboard() {
  // Workflow state: 'chat' → 'quiz' → 'roadmap'
  const [phase, setPhase] = useState('chat')
  const [quizResult, setQuizResult] = useState(null)

  const handleGenerateQuiz = () => setPhase('quiz')
  const handleQuizSubmit = (result) => {
    setQuizResult(result)
    setTimeout(() => setPhase('roadmap'), 500)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex h-screen bg-bg overflow-hidden">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Center Panel */}
      <main className="flex-1 flex flex-col h-full min-w-0 relative">
        {/* Subtle BG glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(167,139,250,0.04) 0%, transparent 50%)' }} />

        {phase === 'chat' && (
          <div className="flex-1 flex flex-col h-full relative z-10">
            <ChatSection onGenerateQuiz={handleGenerateQuiz} />
          </div>
        )}

        <AnimatePresence mode="wait">
          {phase === 'quiz' && (
            <motion.div key="quiz" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="flex-1 overflow-hidden p-6 relative z-10">
              <QuizSection onSubmit={handleQuizSubmit} />
            </motion.div>
          )}
          {phase === 'roadmap' && (
            <motion.div key="roadmap" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="flex-1 overflow-hidden p-6 relative z-10">
              <RoadmapSection quizResult={quizResult} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Right Panel */}
      <RightPanel />
    </motion.div>
  )
}
