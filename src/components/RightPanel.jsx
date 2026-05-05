import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Zap, AlertTriangle, Target, ArrowRight, TrendingUp, Loader2, RefreshCw } from 'lucide-react'
import { api } from '../lib/api'

/* RightPanel width token — 320px */
const PANEL_W = 320

const COLORS = ['#A78BFA', '#F472B6', '#14B8A6', '#F59E0B']

const ERROR_COLOR_MAP = {
  'Concept Confusion':   '#F472B6',
  'Missing Foundation':  '#F59E0B',
  'Procedural Error':    '#14B8A6',
  'Careless Mistake':    '#A78BFA',
  'Shallow Understanding': '#F97316',
}

function getGuestUserId() {
  const key = 'cortex_guest_user_id'
  let id = localStorage.getItem(key)
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(key, id) }
  return id
}

// ── Score Ring ────────────────────────────────────────────────────────────────
function ScoreRing({ score = 0, improvement = null }) {
  const radius = 40
  const circ = 2 * Math.PI * radius
  const offset = circ - (score / 100) * circ
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg width="112" height="112" viewBox="0 0 112 112" className="transform -rotate-90">
          <circle cx="56" cy="56" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <motion.circle
            cx="56" cy="56" r={radius} fill="none"
            stroke="url(#scoreGrad)" strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
          <defs>
            <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-2xl font-bold text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            {Math.round(score)}
          </motion.span>
          <span className="text-[9px] text-slate-400 uppercase tracking-wider">Score</span>
        </div>
      </div>
      {improvement !== null && (
        <span
          className="text-xs font-bold mt-1 flex items-center gap-1"
          style={{ color: improvement >= 0 ? '#14B8A6' : '#F472B6' }}
        >
          <TrendingUp size={11} />
          {improvement >= 0 ? '+' : ''}{Math.round(improvement)} this session
        </span>
      )}
    </div>
  )
}

/* ── Reusable panel section ── */
function PanelSection({ children, className = '' }) {
  return (
    <div className={`px-6 py-6 border-b border-[rgba(167,139,250,0.08)] shrink-0 ${className}`}>
      {children}
    </div>
  )
}

// ── Loading skeleton ──────────────────────────────────────────────────────────
function Skeleton({ className = '' }) {
  return (
    <div
      className={`rounded-lg animate-pulse ${className}`}
      style={{ background: 'rgba(255,255,255,0.04)' }}
    />
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function RightPanel({ latestCognitiveResult = null }) {
  const userId = getGuestUserId()

  const [scoreData, setScoreData] = useState(null)
  const [insightData, setInsightData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      setLoading(true)
      try {
        const [scoreRes, insightRes] = await Promise.allSettled([
          api.getScore(userId),
          api.getLearningInsights(userId),
        ])

        if (cancelled) return

        if (scoreRes.status === 'fulfilled') setScoreData(scoreRes.value)
        if (insightRes.status === 'fulfilled') setInsightData(insightRes.value)
      } catch {
        // Graceful degradation — show demo data
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchData()
    return () => { cancelled = true }
  }, [userId, refreshKey])

  // When a new cognitive result comes in, refresh the panel data
  useEffect(() => {
    if (latestCognitiveResult) {
      setRefreshKey(k => k + 1)
    }
  }, [latestCognitiveResult])

  // ── Derived display values ─────────────────────────────────────────────────
  const cortexScore = latestCognitiveResult?.cortex_score ?? scoreData?.cortex_score ?? 0
  const breakdown = latestCognitiveResult?.score_breakdown ?? scoreData?.breakdown ?? null
  const tracks = insightData?.tracks ?? []
  const insights = latestCognitiveResult?.insights?.length
    ? latestCognitiveResult.insights
    : insightData?.insights ?? []

  // Build breakdown bars
  const breakdownItems = breakdown
    ? [
        { label: 'Accuracy',    value: Math.round((breakdown.accuracy / 30) * 100),    color: '#A78BFA' },
        { label: 'Explanation', value: Math.round((breakdown.explanation / 30) * 100), color: '#F472B6' },
        { label: 'Consistency', value: Math.round((breakdown.consistency / 25) * 100), color: '#14B8A6' },
        { label: 'Confidence',  value: Math.round((breakdown.confidence / 15) * 100),  color: '#F59E0B' },
      ]
    : [
        { label: 'Accuracy',    value: 0, color: '#A78BFA' },
        { label: 'Explanation', value: 0, color: '#F472B6' },
        { label: 'Consistency', value: 0, color: '#14B8A6' },
        { label: 'Confidence',  value: 0, color: '#F59E0B' },
      ]

  // Top misconceptions from tracks
  const misconceptions = tracks.slice(0, 3).map(t => ({
    text: `${t.error_type}: "${t.topic}" (×${t.frequency})`,
    color: ERROR_COLOR_MAP[t.error_type] ?? '#A78BFA',
  }))

  const focusTopic = latestCognitiveResult
    ? { topic: latestCognitiveResult.teaching_explanation?.slice(0, 40) + '…', isHigh: !latestCognitiveResult.is_correct }
    : tracks.length
      ? { topic: tracks[0].topic, isHigh: tracks[0].frequency > 2 }
      : { topic: 'Keep chatting to build your profile', isHigh: false }

  const improvement = latestCognitiveResult?.improvement ?? null

  return (
    <motion.aside
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="hidden xl:flex h-full shrink-0 glass-strong border-l border-[rgba(167,139,250,0.12)] flex-col overflow-y-auto"
      style={{ width: PANEL_W, minWidth: PANEL_W }}
    >
      {/* ── Cortex Score ── */}
      <PanelSection>
        <div className="flex items-center gap-2 mb-6">
          <Zap size={14} className="text-amber-400" />
          <h3 className="text-sm font-semibold text-white">Cortex Score</h3>
          <button
            onClick={() => setRefreshKey(k => k + 1)}
            title="Refresh"
            className="ml-auto p-1 rounded-lg text-slate-500 hover:text-violet-400 transition-colors"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <Skeleton className="w-28 h-28 rounded-full" />
          </div>
        ) : (
          <ScoreRing score={cortexScore} improvement={improvement} />
        )}
      </PanelSection>

      {/* ── Score Breakdown ── */}
      <PanelSection>
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-[0.14em] mb-6">
          Score Breakdown
        </h4>
        {loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-8" />)}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {breakdownItems.map((item, i) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="font-semibold" style={{ color: item.color }}>
                    {item.value}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.value}%` }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 1, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </PanelSection>

      {/* ── Misconception Memory ── */}
      <PanelSection>
        <div className="flex items-center gap-2 mb-6">
          <AlertTriangle size={14} className="text-amber-400" />
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-[0.14em]">
            Misconception Memory
          </h4>
        </div>
        {loading ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : misconceptions.length > 0 ? (
          <div className="flex flex-col gap-3">
            {misconceptions.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.15 }}
                className="text-sm text-slate-400 px-4 py-3 rounded-xl flex items-start gap-2"
                style={{
                  background: `${m.color}0d`,
                  border: `1px solid ${m.color}20`,
                }}
              >
                <span className="shrink-0 mt-0.5" style={{ color: m.color }}>⚠</span>
                <span className="text-xs leading-snug">{m.text}</span>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 text-center py-2">
            No patterns detected yet — complete a quiz to build your profile
          </p>
        )}

        {/* Live insights */}
        {insights.length > 0 && (
          <div className="mt-4 flex flex-col gap-2">
            {insights.slice(0, 2).map((ins, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 + i * 0.1 }}
                className="text-[11px] text-amber-300 px-3 py-2 rounded-xl leading-snug"
                style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.1)' }}
              >
                💡 {ins}
              </motion.div>
            ))}
          </div>
        )}
      </PanelSection>

      {/* ── Focus Area ── */}
      <PanelSection>
        <div className="flex items-center gap-2 mb-6">
          <Target size={14} className="text-pink-400" />
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-[0.14em]">
            Focus Area
          </h4>
        </div>
        <div
          className="rounded-xl p-4"
          style={{
            background: 'linear-gradient(135deg,rgba(244,114,182,0.1),rgba(167,139,250,0.08))',
            border: '1px solid rgba(244,114,182,0.2)',
          }}
        >
          <p className="text-sm font-semibold text-pink-300 leading-snug">
            {loading ? '…' : focusTopic.topic}
          </p>
          <p className="text-xs text-slate-500 mt-2" style={{ lineHeight: '1.6' }}>
            {focusTopic.isHigh
              ? 'Needs significant reinforcement — prioritize practice'
              : 'Solid foundation — continue to deepen understanding'}
          </p>
        </div>
      </PanelSection>

      {/* ── Next Action ── */}
      <div className="p-6 pt-6 mt-auto shrink-0">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-[0.14em] mb-6">
          Next Action
        </h4>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center gap-4 px-5 py-4 rounded-xl text-base font-medium text-white"
          style={{
            background: 'linear-gradient(135deg,rgba(20,184,166,0.2),rgba(167,139,250,0.15))',
            border: '1px solid rgba(20,184,166,0.3)',
          }}
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)' }}
          >
            <ArrowRight size={16} color="white" />
          </div>
          <div className="text-left">
            <p className="text-teal-300 font-semibold text-sm">
              {tracks.length ? `Practice ${tracks[0]?.topic}` : 'Start a Quiz'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {tracks.length ? 'Target your weak areas' : '5 questions on current topic'}
            </p>
          </div>
        </motion.button>
      </div>
    </motion.aside>
  )
}
