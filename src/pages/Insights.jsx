import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import AppShell from '../components/layout/AppShell'
import PageContainer from '../components/layout/PageContainer'
import Card from '../components/layout/Card'
import { BarChart3, TrendingUp, AlertTriangle, Brain } from 'lucide-react'
import { api } from '../lib/api'
import { loadChatHistory, extractTopics } from '../lib/chatStore'
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts'

function getGuestUserId() {
  const key = 'cortex_guest_user_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}

const demoScoreHistory = [
  { day: 'Mon', score: 62 }, { day: 'Tue', score: 68 }, { day: 'Wed', score: 65 },
  { day: 'Thu', score: 72 }, { day: 'Fri', score: 75 }, { day: 'Sat', score: 71 }, { day: 'Sun', score: 78 },
]

const radarData = [
  { subject: 'Conceptual', A: 85 }, { subject: 'Application', A: 70 },
  { subject: 'Recall', A: 60 }, { subject: 'Reasoning', A: 78 },
  { subject: 'Speed', A: 65 }, { subject: 'Accuracy', A: 82 },
]

const weakAreas = [
  { topic: 'Overfitting vs Underfitting', severity: 'high', score: 35 },
  { topic: 'Gradient Vanishing', severity: 'medium', score: 52 },
  { topic: 'Regularization Types', severity: 'medium', score: 58 },
  { topic: 'Backpropagation Math', severity: 'low', score: 68 },
]

function buildPatterns(chatStats) {
  return [
    { label: 'Sessions', value: String(chatStats.total), icon: '💬' },
    { label: 'Last Active', value: chatStats.lastActive ? 'Recent' : '—', icon: '⏱️' },
    { label: 'Topics Found', value: String(chatStats.topics), icon: '📚' },
    { label: 'Streak', value: chatStats.total > 0 ? 'Active' : '—', icon: '🔥' },
  ]
}

const defaultPatterns = [
  { label: 'Best Time', value: 'Afternoons', icon: '☀️' },
  { label: 'Avg Session', value: '28 min', icon: '⏱️' },
  { label: 'Streak', value: '7 days', icon: '🔥' },
  { label: 'Topics Covered', value: '12', icon: '📚' },
]

const defaultWeakAreas = [
  { topic: 'Overfitting vs Underfitting', severity: 'high', score: 35 },
  { topic: 'Gradient Vanishing', severity: 'medium', score: 52 },
  { topic: 'Regularization Types', severity: 'medium', score: 58 },
  { topic: 'Backpropagation Math', severity: 'low', score: 68 },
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
  const [score, setScore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [chatStats, setChatStats] = useState({ total: 0, lastActive: null, topics: 0 })
  const [weakAreas, setWeakAreas] = useState(defaultWeakAreas)

  useEffect(() => {
    const fetchScore = async () => {
      try {
        const userId = getGuestUserId()
        const local = loadChatHistory(userId)
        const last = local.length ? local[local.length - 1].timestamp : null
        const topics = extractTopics(userId, 8)
        setChatStats({ total: local.length, lastActive: last, topics: topics.length })
        setWeakAreas(topics.length ? topics : defaultWeakAreas)
        const data = await api.getScore(userId)
        setScore(data)
      } catch {
        setScore({ cortex_score: 0, breakdown: { accuracy: 0, explanation: 0, consistency: 0, confidence: 0 } })
      } finally {
        setLoading(false)
      }
    }
    fetchScore()
  }, [])

  const scoreHistory = demoScoreHistory.map(d => ({
    ...d,
    score: score?.cortex_score ? Math.round(score.cortex_score * (0.7 + Math.random() * 0.3)) : d.score
  }))

  return (
    <AppShell>
      <PageContainer>
        {/* Page Header */}
        <div className="flex items-center gap-4 mb-8">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg,#F59E0B,#F472B6)' }}
          >
            <BarChart3 size={20} color="white" />
          </div>
          <div>
            <h1
              className="text-2xl font-semibold text-white"
              style={{ fontFamily: 'Outfit', lineHeight: '1.2' }}
            >
              Learning Insights
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {loading
                ? 'Loading analytics…'
                : score?.cortex_score
                  ? `Cortex Score: ${score.cortex_score} / 100`
                  : 'Your learning analytics and improvement trends'}
            </p>
            {!loading && (
              <p className="text-[11px] text-slate-500 mt-1">
                {chatStats.total} saved chat sessions
                {chatStats.lastActive ? ` • Last activity: ${new Date(chatStats.lastActive).toLocaleString()}` : ''}
              </p>
            )}
          </div>
        </div>

        {/* Pattern Stats — 4-col grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {(chatStats.total ? buildPatterns(chatStats) : defaultPatterns).map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="text-center">
                <span className="text-2xl">{p.icon}</span>
                <p
                  className="text-lg font-bold text-white mt-2 mb-0.5"
                  style={{ fontFamily: 'Outfit' }}
                >
                  {p.value}
                </p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{p.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts — 2-col grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Score Trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp size={14} className="text-teal-400" />
                <h3 className="text-sm font-semibold text-white">Score Trend</h3>
                <span className="ml-auto text-[10px] text-teal-400 font-medium">
                  +16 pts this week
                </span>
              </div>
              <ResponsiveContainer width="100%" height={180}>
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
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#A78BFA"
                    strokeWidth={2}
                    fill="url(#areaGrad)"
                    dot={{ fill: '#A78BFA', r: 4, strokeWidth: 2, stroke: '#020617' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          {/* Skills Radar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <div className="flex items-center gap-2 mb-5">
                <Brain size={14} className="text-violet-400" />
                <h3 className="text-sm font-semibold text-white">Skill Distribution</h3>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    dataKey="A"
                    stroke="#A78BFA"
                    fill="#A78BFA"
                    fillOpacity={0.15}
                    strokeWidth={2}
                    dot={{ fill: '#A78BFA', r: 3 }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        </div>

        {/* Weak Areas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <div className="flex items-center gap-2 mb-5">
              <AlertTriangle size={14} className="text-amber-400" />
              <h3 className="text-sm font-semibold text-white">Weak Areas to Improve</h3>
            </div>
            <div className="flex flex-col gap-3">
              {weakAreas.map((w, i) => {
                const color =
                  w.severity === 'high'
                    ? '#ef4444'
                    : w.severity === 'medium'
                    ? '#F59E0B'
                    : '#14B8A6'
                return (
                  <motion.div
                    key={w.topic}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.08 }}
                  >
                    <Card className="flex items-center gap-4">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                      <span className="text-sm text-slate-300 flex-1">{w.topic}</span>
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-md"
                        style={{ background: `${color}18`, color }}
                      >
                        {w.severity}
                      </span>
                      <div className="w-24 h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${w.score}%`, background: color }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-400 w-8 text-right">
                        {w.score}%
                      </span>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          </Card>
        </motion.div>
      </PageContainer>
    </AppShell>
  )
}
