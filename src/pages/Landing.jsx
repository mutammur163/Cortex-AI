import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Brain, MessageSquare, Zap, Map, TrendingUp,
  ArrowRight, Sparkles, ChevronRight, Star,
} from 'lucide-react'
import NeuralOrbScene from '../components/NeuralOrb'
import SectionHeader from '../components/layout/SectionHeader'
import Card from '../components/layout/Card'

/* ─── Animation helpers ─── */
const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }

/* ─── Shared container ─── */
function Container({ children, className = '' }) {
  return (
    <div className={`max-w-7xl mx-auto px-6 ${className}`}>{children}</div>
  )
}

/* ─── Particle field ─── */
function ParticleField() {
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2.5 + 1,
    delay: Math.random() * 5,
    dur: 4 + Math.random() * 6,
    opacity: Math.random() * 0.4 + 0.1,
  }))
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background:
              p.id % 3 === 0 ? '#A78BFA' : p.id % 3 === 1 ? '#F472B6' : '#14B8A6',
            opacity: p.opacity,
          }}
          animate={{ y: [0, -18, 0], opacity: [p.opacity, p.opacity + 0.2, p.opacity] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

/* ─── Floating info card ─── */
function FloatingCard({ children, className = '', delay = 0, x = 0, y = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.7, ease: 'easeOut' }}
      style={{ x, y }}
      className={`glass rounded-2xl p-4 ${className}`}
    >
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 4 + delay, repeat: Infinity, ease: 'easeInOut' }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

/* ─── Navbar ─── */
function Navbar() {
  const navigate = useNavigate()
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50 glass-strong"
    >
      <Container className="h-16 flex items-center justify-between">
        {/* Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}
          >
            <Brain size={16} color="white" />
          </div>
          <span
            className="font-bold text-white text-lg"
            style={{ fontFamily: 'Outfit' }}
          >
            CortexAI
          </span>
        </div>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
          <a href="#results" className="hover:text-white transition-colors">Results</a>
        </div>

        {/* CTAs */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/home')}
            className="text-sm text-slate-300 hover:text-white px-4 py-2 transition-colors"
          >
            Log In
          </button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/home')}
            className="text-sm font-semibold text-white px-5 py-2.5 rounded-xl"
            style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}
          >
            Get Started
          </motion.button>
        </div>
      </Container>
    </motion.nav>
  )
}

/* ─── Hero ─── */
function HeroSection() {
  const navigate = useNavigate()
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  const handleMouse = (e) => {
    const { clientX, clientY, currentTarget } = e
    const { width, height } = currentTarget.getBoundingClientRect()
    setMousePos({ x: (clientX / width - 0.5) * 20, y: (clientY / height - 0.5) * 20 })
  }

  return (
    <section
      onMouseMove={handleMouse}
      className="relative min-h-screen flex items-center overflow-hidden pt-16"
    >
      {/* BG glows */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 40%, rgba(167,139,250,0.12) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(244,114,182,0.08) 0%, transparent 50%)',
        }}
      />
      <ParticleField />

      <Container className="grid lg:grid-cols-2 gap-12 items-center relative z-10 py-20">
        {/* Left — copy */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
        >
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-violet-300 mb-6"
          >
            <Sparkles size={12} /> AI-Powered Adaptive Learning
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6"
            style={{ fontFamily: 'Outfit', lineHeight: '1.15', letterSpacing: '-0.02em' }}
          >
            Understand How You{' '}
            <span className="gradient-text" style={{ display: 'inline-block' }}>Think.</span>
            <br />
            <span style={{ display: 'block', marginTop: '0.15em' }}>
              Not Just What You Answer.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-base text-slate-400 max-w-lg mb-8"
            style={{ lineHeight: '1.75' }}
          >
            An AI tutor that teaches, adapts, tests, and guides your learning. Built to
            understand your thought process, not just your scores.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/home')}
              className="btn-gradient flex items-center gap-2 text-sm"
            >
              <span className="relative z-10 flex items-center gap-2">
                Start Learning <ArrowRight size={16} />
              </span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/home')}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-violet-300 flex items-center gap-2"
              style={{
                border: '1px solid rgba(167,139,250,0.3)',
                background: 'rgba(167,139,250,0.08)',
              }}
            >
              Try Demo <ChevronRight size={16} />
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Right — 3-D Orb */}
        <motion.div
          style={{ x: mousePos.x, y: mousePos.y }}
          transition={{ type: 'spring', stiffness: 50 }}
          className="relative h-[400px] lg:h-[500px]"
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-full">
              <NeuralOrbScene interactive />
            </div>
          </div>
          {/* Floating cards */}
          <FloatingCard
            delay={0.6}
            className="absolute top-8 -left-4 w-48"
            x={-mousePos.x * 0.3}
            y={-mousePos.y * 0.3}
          >
            <div className="flex items-center gap-2">
              <MessageSquare size={14} className="text-violet-400" />
              <span className="text-xs text-slate-300 font-medium">AI Chat Tutor</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Learns your thinking style</p>
          </FloatingCard>

          <FloatingCard
            delay={0.9}
            className="absolute bottom-16 -right-2 w-44"
            x={mousePos.x * 0.2}
            y={mousePos.y * 0.2}
          >
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-amber-400" />
              <span className="text-xs text-slate-300 font-medium">Dynamic Quiz</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Generated from your chat</p>
          </FloatingCard>

          <FloatingCard
            delay={1.2}
            className="absolute top-1/2 -right-8 w-40"
            x={mousePos.x * 0.15}
            y={-mousePos.y * 0.15}
          >
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-teal-400" />
              <span className="text-xs text-slate-300 font-medium">Score: 78</span>
            </div>
            <div className="h-1 rounded-full bg-white/10 mt-2 overflow-hidden">
              <div
                className="h-full w-[78%] rounded-full"
                style={{ background: 'linear-gradient(90deg,#14B8A6,#A78BFA)' }}
              />
            </div>
          </FloatingCard>
        </motion.div>
      </Container>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] text-slate-500 uppercase tracking-widest">Scroll</span>
        <div className="w-5 h-8 rounded-full border border-slate-700 flex items-start justify-center p-1">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-violet-400"
          />
        </div>
      </motion.div>
    </section>
  )
}

/* ─── How It Works ─── */
const steps = [
  { icon: MessageSquare, label: 'Chat', desc: 'Ask questions naturally', color: '#A78BFA' },
  { icon: Brain, label: 'Learn', desc: 'AI adapts to you', color: '#F472B6' },
  { icon: Zap, label: 'Quiz', desc: 'Test understanding', color: '#F59E0B' },
  { icon: TrendingUp, label: 'Improve', desc: 'Track progress', color: '#14B8A6' },
  { icon: Map, label: 'Roadmap', desc: 'Guided path ahead', color: '#A78BFA' },
]

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative py-20 md:py-28"
      style={{ borderTop: '1px solid rgba(167,139,250,0.06)' }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 30% 50%, rgba(167,139,250,0.06) 0%, transparent 50%)',
        }}
      />
      <Container className="relative z-10">
        <SectionHeader
          eyebrow="Workflow"
          eyebrowColor="text-violet-400"
          title="How It Works"
        />

        {/* Steps row */}
        <div className="flex flex-col md:flex-row items-start md:items-start justify-between gap-8 relative">
          {/* Connector line */}
          <div
            className="hidden md:block absolute h-px"
            style={{
              top: '32px',
              left: 'calc(10% + 32px)',
              right: 'calc(10% + 32px)',
              background:
                'linear-gradient(90deg,#A78BFA,#F472B6,#F59E0B,#14B8A6,#A78BFA)',
              opacity: 0.4,
            }}
          />
          {steps.map((s, i) => {
            const Icon = s.icon
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center text-center relative z-10 flex-1"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{
                    background: `${s.color}18`,
                    border: `1px solid ${s.color}40`,
                    boxShadow: `0 0 24px ${s.color}20`,
                  }}
                >
                  <Icon size={24} style={{ color: s.color }} />
                </motion.div>
                <div style={{ marginTop: '16px' }}>
                  <h3
                    className="text-sm font-bold text-white"
                    style={{ marginBottom: '6px' }}
                  >
                    {s.label}
                  </h3>
                  <p className="text-xs text-slate-500">{s.desc}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/* ─── Features ─── */
const features = [
  {
    icon: MessageSquare,
    title: 'AI Chat Tutor',
    desc: 'Have natural conversations about any topic. The AI adapts its explanations to match your understanding level and learning style.',
    color: '#A78BFA',
  },
  {
    icon: Zap,
    title: 'Dynamic Quiz Generation',
    desc: 'Quizzes are generated from your actual conversation — testing what you discussed, not random textbook questions.',
    color: '#F59E0B',
  },
  {
    icon: Map,
    title: 'Personalized Roadmap',
    desc: 'Based on your quiz results and misconceptions, receive a step-by-step plan to achieve mastery.',
    color: '#14B8A6',
  },
]

function Features() {
  return (
    <section
      id="features"
      className="relative py-20 md:py-28"
      style={{ borderTop: '1px solid rgba(167,139,250,0.06)' }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 70% 50%, rgba(244,114,182,0.06) 0%, transparent 50%)',
        }}
      />
      <Container className="relative z-10">
        <SectionHeader
          eyebrow="Features"
          eyebrowColor="text-pink-400"
          title={
            <>
              Everything You Need to{' '}
              <span className="gradient-text" style={{ display: 'inline-block' }}>
                Learn Smarter
              </span>
            </>
          }
        />

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
              >
                <Card hover className="h-full group">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                    style={{
                      background: `${f.color}18`,
                      border: `1px solid ${f.color}30`,
                    }}
                  >
                    <Icon size={22} style={{ color: f.color }} />
                  </div>
                  <h3
                    className="text-base font-bold text-white mb-3"
                    style={{ fontFamily: 'Outfit', lineHeight: '1.3' }}
                  >
                    {f.title}
                  </h3>
                  <p className="text-sm text-slate-400" style={{ lineHeight: '1.7' }}>
                    {f.desc}
                  </p>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/* ─── Results ─── */
const stats = [
  { val: null, label: 'Concept Retention', sub: 'after 2 weeks', isCounter: true },
  { val: '3.2x', label: 'Faster Learning', sub: 'vs traditional methods' },
  { val: '89%', label: 'Student Satisfaction', sub: 'rate it excellent' },
]

function ResultsSection() {
  const [count, setCount] = useState(0)
  // simple counter on mount
  useState(() => {
    let t = setInterval(
      () => setCount((p) => (p >= 94 ? (clearInterval(t), 94) : p + 1)),
      20,
    )
    return () => clearInterval(t)
  }, [])

  return (
    <section
      id="results"
      className="relative py-20 md:py-28 flex flex-col items-center"
      style={{ borderTop: '1px solid rgba(167,139,250,0.06)' }}
    >
      <Container className="relative z-10">
        <SectionHeader
          eyebrow="Results"
          eyebrowColor="text-teal-400"
          title={
            <>
              Students See{' '}
              <span className="gradient-text-teal" style={{ display: 'inline-block' }}>
                Real Improvement
              </span>
            </>
          }
        />

        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { val: `${count}%`, label: 'Concept Retention', sub: 'after 2 weeks' },
            { val: '3.2x', label: 'Faster Learning', sub: 'vs traditional methods' },
            { val: '89%', label: 'Student Satisfaction', sub: 'rate it excellent' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
            >
              <Card className="text-center py-8">
                <p
                  className="text-5xl font-bold gradient-text mb-3"
                  style={{ fontFamily: 'Outfit', lineHeight: '1' }}
                >
                  {s.val}
                </p>
                <p className="text-sm font-semibold text-white mb-1">{s.label}</p>
                <p className="text-xs text-slate-500">{s.sub}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ─── Footer ─── */
function Footer() {
  return (
    <footer
      className="py-10"
      style={{ borderTop: '1px solid rgba(167,139,250,0.1)' }}
    >
      <Container className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Brain size={18} className="text-violet-400" />
          <span className="font-bold text-white" style={{ fontFamily: 'Outfit' }}>
            CortexAI
          </span>
        </div>
        <p className="text-xs text-slate-500">© 2026 CortexAI. Built for thinkers.</p>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
          ))}
          <span className="text-xs text-slate-400 ml-2">Rated 4.9/5</span>
        </div>
      </Container>
    </footer>
  )
}

/* ─── Page ─── */
export default function Landing() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen stars-bg overflow-x-hidden"
      style={{ backgroundColor: '#020617' }}
    >
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <Features />
      <ResultsSection />
      <Footer />
    </motion.div>
  )
}
