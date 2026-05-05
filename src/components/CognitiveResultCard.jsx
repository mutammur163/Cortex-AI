import { motion } from 'framer-motion'
import { Brain, Target, Zap, BookOpen, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react'

// ── Error type config ─────────────────────────────────────────────────────────
const ERROR_CONFIG = {
  'Concept Confusion': {
    color: '#F472B6',
    bg: 'rgba(244,114,182,0.08)',
    border: 'rgba(244,114,182,0.2)',
    icon: Brain,
    label: 'Concept Confusion',
  },
  'Missing Foundation': {
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.2)',
    icon: BookOpen,
    label: 'Missing Foundation',
  },
  'Procedural Error': {
    color: '#14B8A6',
    bg: 'rgba(20,184,166,0.08)',
    border: 'rgba(20,184,166,0.2)',
    icon: Target,
    label: 'Procedural Error',
  },
  'Careless Mistake': {
    color: '#A78BFA',
    bg: 'rgba(167,139,250,0.08)',
    border: 'rgba(167,139,250,0.2)',
    icon: AlertCircle,
    label: 'Careless Mistake',
  },
  'Shallow Understanding': {
    color: '#F97316',
    bg: 'rgba(249,115,22,0.08)',
    border: 'rgba(249,115,22,0.2)',
    icon: Zap,
    label: 'Shallow Understanding',
  },
}

// ── Teaching mode config ──────────────────────────────────────────────────────
const MODE_CONFIG = {
  Simple: { color: '#14B8A6', label: '⚡ Simple' },
  Analogy: { color: '#A78BFA', label: '🔗 Analogy' },
  'Step-by-step': { color: '#F472B6', label: '📋 Step-by-step' },
}

// ── Score bar ─────────────────────────────────────────────────────────────────
function ScoreBar({ label, score, reason, color, delay = 0 }) {
  const pct = Math.round((score / 10) * 100)
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-semibold text-slate-300">{label}</span>
        <span className="text-xs font-bold" style={{ color }}>{score}/10</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden mb-1.5">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ delay, duration: 0.9, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <p className="text-[11px] text-slate-500 leading-snug">{reason}</p>
    </div>
  )
}

// ── Cortex score ring ─────────────────────────────────────────────────────────
function MiniScoreRing({ score = 0, improvement = null }) {
  const radius = 28
  const circ = 2 * Math.PI * radius
  const offset = circ - (score / 100) * circ
  const isPositive = improvement !== null && improvement >= 0

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-20 h-20">
        <svg width="80" height="80" viewBox="0 0 80 80" className="transform -rotate-90">
          <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
          <circle
            cx="40" cy="40" r={radius} fill="none"
            stroke="url(#cogScoreGrad)" strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-1000"
          />
          <defs>
            <linearGradient id="cogScoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-white">{Math.round(score)}</span>
          <span className="text-[8px] text-slate-400 uppercase tracking-wider">Score</span>
        </div>
      </div>
      {improvement !== null && (
        <span
          className="text-xs font-bold mt-1"
          style={{ color: isPositive ? '#14B8A6' : '#F472B6' }}
        >
          {isPositive ? '+' : ''}{Math.round(improvement)} pts
        </span>
      )}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function CognitiveResultCard({ result, questionIndex }) {
  if (!result) return null

  const errConf = ERROR_CONFIG[result.error_type] || ERROR_CONFIG['Shallow Understanding']
  const ErrIcon = errConf.icon
  const modeConf = MODE_CONFIG[result.teaching_mode] || MODE_CONFIG['Simple']

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-4 rounded-2xl overflow-hidden"
      style={{
        background: 'rgba(10,10,25,0.7)',
        border: '1px solid rgba(167,139,250,0.15)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* ── Header ── */}
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{
          background: 'linear-gradient(135deg,rgba(167,139,250,0.08),rgba(244,114,182,0.05))',
          borderBottom: '1px solid rgba(167,139,250,0.1)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}
          >
            <Brain size={15} color="white" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Cognitive Analysis</p>
            <p className="text-[10px] text-slate-400">
              {result.is_correct ? '✅ Correct answer' : '❌ Incorrect answer'}
              {' — '}Q{questionIndex}
            </p>
          </div>
        </div>
        <MiniScoreRing score={result.cortex_score} improvement={result.improvement} />
      </div>

      <div className="p-5 flex flex-col gap-5">

        {/* ── Error Type ── */}
        <div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
            Error Diagnosis
          </p>
          <div
            className="flex items-start gap-3 p-3 rounded-xl"
            style={{ background: errConf.bg, border: `1px solid ${errConf.border}` }}
          >
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: `${errConf.color}20` }}
            >
              <ErrIcon size={13} style={{ color: errConf.color }} />
            </div>
            <div>
              <span
                className="text-xs font-bold"
                style={{ color: errConf.color }}
              >
                {errConf.label}
              </span>
              <p className="text-xs text-slate-400 mt-1 leading-snug">{result.reason}</p>
              {result.error_frequency > 1 && (
                <p className="text-[10px] text-amber-400 mt-1.5 font-medium">
                  ⚠ This pattern has appeared {result.error_frequency} times
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Explanation Scores ── */}
        <div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
            Explanation Quality
          </p>
          <ScoreBar label="Clarity" score={result.clarity} reason={result.clarity_reason} color="#A78BFA" delay={0.1} />
          <ScoreBar label="Accuracy" score={result.accuracy} reason={result.accuracy_reason} color="#F472B6" delay={0.2} />
          <ScoreBar label="Depth" score={result.depth} reason={result.depth_reason} color="#14B8A6" delay={0.3} />
        </div>

        {/* ── Adaptive Teaching ── */}
        <div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
            Adaptive Teaching
          </p>
          <div
            className="rounded-xl p-4"
            style={{
              background: 'linear-gradient(135deg,rgba(167,139,250,0.06),rgba(244,114,182,0.04))',
              border: '1px solid rgba(167,139,250,0.12)',
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{
                  background: `${modeConf.color}18`,
                  color: modeConf.color,
                  border: `1px solid ${modeConf.color}30`,
                }}
              >
                {modeConf.label} mode
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
              {result.teaching_explanation}
            </p>
          </div>
        </div>

        {/* ── Score Breakdown ── */}
        <div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
            Score Breakdown
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Accuracy', value: result.score_breakdown?.accuracy ?? 0, max: 30, color: '#A78BFA' },
              { label: 'Explanation', value: result.score_breakdown?.explanation ?? 0, max: 30, color: '#F472B6' },
              { label: 'Consistency', value: result.score_breakdown?.consistency ?? 0, max: 25, color: '#14B8A6' },
              { label: 'Confidence', value: result.score_breakdown?.confidence ?? 0, max: 15, color: '#F59E0B' },
            ].map(({ label, value, max, color }) => (
              <div
                key={label}
                className="rounded-xl p-3 text-center"
                style={{ background: `${color}0d`, border: `1px solid ${color}20` }}
              >
                <p className="text-lg font-bold" style={{ color }}>{Math.round(value)}</p>
                <p className="text-[9px] text-slate-500 uppercase tracking-wider">{label}</p>
                <p className="text-[9px] text-slate-600">/ {max}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Insights ── */}
        {result.insights && result.insights.length > 0 && (
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
              Learning Insights
            </p>
            <div className="flex flex-col gap-2">
              {result.insights.map((insight, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="flex items-start gap-2 text-xs text-slate-400 px-3 py-2.5 rounded-xl"
                  style={{
                    background: 'rgba(245,158,11,0.06)',
                    border: '1px solid rgba(245,158,11,0.12)',
                  }}
                >
                  <span className="shrink-0 text-amber-400 mt-0.5">💡</span>
                  {insight}
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
