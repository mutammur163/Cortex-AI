import { useState } from 'react'
import { motion } from 'framer-motion'
import AppShell from '../components/layout/AppShell'
import PageContainer from '../components/layout/PageContainer'
import QuizSection from '../components/QuizSection'
import { Dumbbell, Sparkles, BookOpen, Code, FlaskConical, Globe } from 'lucide-react'
import { loadChatHistory, extractTopics } from '../lib/chatStore'
import { api } from '../lib/api'

const defaultTopics = [
  { id: 1, name: 'Neural Networks', icon: BookOpen, color: '#A78BFA', count: 8 },
  { id: 2, name: 'Algorithms', icon: Code, color: '#F472B6', count: 12 },
  { id: 3, name: 'Data Structures', icon: FlaskConical, color: '#14B8A6', count: 10 },
  { id: 4, name: 'Web Development', icon: Globe, color: '#F59E0B', count: 6 },
]

const ICONS = [BookOpen, Code, FlaskConical, Globe]
const COLORS = ['#A78BFA', '#F472B6', '#14B8A6', '#F59E0B']

function getGuestUserId() {
  const key = 'cortex_guest_user_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}

export default function Practice() {
  const [selected, setSelected] = useState(null)
  const [quizStarted, setQuizStarted] = useState(false)
  const [quiz, setQuiz] = useState(null)
  const userId = getGuestUserId()
  const savedChats = loadChatHistory(userId)
  const topicList = extractTopics(userId, 8)
  const topics = topicList.length
    ? topicList.map((t, i) => ({
        id: i,
        name: t.topic,
        icon: ICONS[i % ICONS.length],
        color: COLORS[i % COLORS.length],
        count: Math.max(3, t.count * 2),
      }))
    : defaultTopics

  return (
    <AppShell>
      {!quizStarted ? (
        <PageContainer>
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)' }}
            >
              <Dumbbell size={20} color="white" />
            </div>
            <div>
              <h1
                className="text-2xl font-semibold text-white"
                style={{ fontFamily: 'Outfit', lineHeight: '1.2' }}
              >
                Practice Mode
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Select a topic to generate targeted quizzes
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Using {savedChats.length} saved chat sessions as learning context
              </p>
            </div>
          </div>

          {/* Topic Grid */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            {topics.map((t, i) => {
              const Icon = t.icon
              const active = selected?.id === t.id
              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -3, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelected(t)}
                  className="glass rounded-2xl p-4 md:p-6 cursor-pointer group"
                  style={{
                    border: active
                      ? `1px solid ${t.color}60`
                      : '1px solid rgba(167,139,250,0.1)',
                    background: active
                      ? `linear-gradient(135deg,${t.color}15,${t.color}08)`
                      : undefined,
                    boxShadow: active ? `0 0 30px ${t.color}15` : undefined,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${t.color}18`, border: `1px solid ${t.color}30` }}
                    >
                      <Icon size={18} style={{ color: t.color }} />
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-1 rounded-md"
                      style={{ background: `${t.color}15`, color: t.color }}
                    >
                      {t.count} questions
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">{t.name}</h3>
                  <p className="text-xs text-slate-500" style={{ lineHeight: '1.5' }}>
                    Test your knowledge with AI-generated questions
                  </p>
                </motion.div>
              )
            })}
          </div>

          {/* Start Button */}
          {selected && (
            <motion.button
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={async () => {
                try {
                  const context = [...savedChats, { message: `Topic: ${selected.name}`, response: '' }]
                  const data = await api.generateQuiz(context, 5, userId)
                  setQuiz(data)
                } catch {
                  setQuiz(null)
                }
                setQuizStarted(true)
              }}
              className="w-full h-11 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2"
              style={{
                background: 'linear-gradient(135deg,#A78BFA,#F472B6)',
                boxShadow: '0 8px 24px rgba(167,139,250,0.3)',
              }}
            >
              <Sparkles size={15} /> Generate Quiz on {selected.name}
            </motion.button>
          )}
        </PageContainer>
      ) : (
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="max-w-2xl mx-auto">
            <QuizSection
              quiz={quiz}
              onSubmit={() => {
                setQuizStarted(false)
                setSelected(null)
                setQuiz(null)
              }}
            />
          </div>
        </div>
      )}
    </AppShell>
  )
}
