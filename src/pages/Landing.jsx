import { useRef, useEffect, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Brain, MessageSquare, Zap, Map, TrendingUp, ArrowRight, Sparkles, ChevronRight, Star } from 'lucide-react'
import NeuralOrbScene from '../components/NeuralOrb'

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }

function Navbar() {
  const navigate = useNavigate()
  return (
    <motion.nav initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
            <Brain size={16} color="white" />
          </div>
          <span className="font-bold text-white text-lg" style={{ fontFamily: 'Outfit' }}>CortexAI</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
          <a href="#results" className="hover:text-white transition-colors">Results</a>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/home')} className="text-sm text-slate-300 hover:text-white px-4 py-2 transition-colors">Log In</button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/dashboard')}
            className="text-sm font-semibold text-white px-5 py-2 rounded-xl"
            style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
            Get Started
          </motion.button>
        </div>
      </div>
    </motion.nav>
  )
}

function ParticleField() {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: Math.random() * 3 + 1, delay: Math.random() * 5, dur: 4 + Math.random() * 6,
    opacity: Math.random() * 0.5 + 0.1
  }))
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map(p => (
        <motion.div key={p.id} className="absolute rounded-full"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size, background: p.id % 3 === 0 ? '#A78BFA' : p.id % 3 === 1 ? '#F472B6' : '#14B8A6', opacity: p.opacity }}
          animate={{ y: [0, -20, 0], opacity: [p.opacity, p.opacity + 0.2, p.opacity] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }} />
      ))}
    </div>
  )
}

function FloatingCard({ children, className = '', delay = 0, x = 0, y = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.8, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.8, ease: 'easeOut' }}
      style={{ x, y }}
      className={`glass rounded-2xl p-4 ${className}`}>
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4 + delay, repeat: Infinity, ease: 'easeInOut' }}>
        {children}
      </motion.div>
    </motion.div>
  )
}

function HeroSection() {
  const navigate = useNavigate()
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const handleMouse = (e) => {
    const { clientX, clientY, currentTarget } = e
    const { width, height } = currentTarget.getBoundingClientRect()
    setMousePos({ x: (clientX / width - 0.5) * 20, y: (clientY / height - 0.5) * 20 })
  }

  return (
    <section onMouseMove={handleMouse} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* BG */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(167,139,250,0.12) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(244,114,182,0.08) 0%, transparent 50%)' }} />
      <ParticleField />

      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Left */}
        <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.15 } } }}>
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-violet-300 mb-6">
            <Sparkles size={12} /> AI-Powered Adaptive Learning
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] text-white mb-6" style={{ fontFamily: 'Outfit' }}>
            Understand How You{' '}
            <span className="gradient-text">Think.</span>
            <br />Not Just What You Answer.
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg text-slate-400 max-w-xl mb-8 leading-relaxed">
            An AI tutor that teaches, adapts, tests, and guides your learning. Built to understand your thought process, not just your scores.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/dashboard')}
              className="btn-gradient flex items-center gap-2 text-sm relative z-10">
              <span className="relative z-10 flex items-center gap-2">Start Learning <ArrowRight size={16} /></span>
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-xl text-sm font-semibold text-violet-300 flex items-center gap-2"
              style={{ border: '1px solid rgba(167,139,250,0.3)', background: 'rgba(167,139,250,0.08)' }}>
              Try Demo <ChevronRight size={16} />
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Right - 3D Orb */}
        <motion.div style={{ x: mousePos.x, y: mousePos.y }} transition={{ type: 'spring', stiffness: 50 }}
          className="relative h-[400px] lg:h-[500px]">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-full"><NeuralOrbScene interactive /></div>
          </div>
          {/* Floating cards */}
          <FloatingCard delay={0.6} className="absolute top-8 -left-4 w-48" x={-mousePos.x * 0.3} y={-mousePos.y * 0.3}>
            <div className="flex items-center gap-2">
              <MessageSquare size={14} className="text-violet-400" />
              <span className="text-xs text-slate-300 font-medium">AI Chat Tutor</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Learns your thinking style</p>
          </FloatingCard>
          <FloatingCard delay={0.9} className="absolute bottom-16 -right-2 w-44" x={mousePos.x * 0.2} y={mousePos.y * 0.2}>
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-amber-400" />
              <span className="text-xs text-slate-300 font-medium">Dynamic Quiz</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Generated from your chat</p>
          </FloatingCard>
          <FloatingCard delay={1.2} className="absolute top-1/2 -right-8 w-40" x={mousePos.x * 0.15} y={-mousePos.y * 0.15}>
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-teal-400" />
              <span className="text-xs text-slate-300 font-medium">Score: 78</span>
            </div>
            <div className="h-1 rounded-full bg-white/10 mt-2 overflow-hidden">
              <div className="h-full w-[78%] rounded-full" style={{ background: 'linear-gradient(90deg,#14B8A6,#A78BFA)' }} />
            </div>
          </FloatingCard>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-[10px] text-slate-500 uppercase tracking-widest">Scroll</span>
        <div className="w-5 h-8 rounded-full border border-slate-700 flex items-start justify-center p-1">
          <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 2, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-violet-400" />
        </div>
      </motion.div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { icon: MessageSquare, label: 'Chat', desc: 'Ask questions naturally', color: '#A78BFA' },
    { icon: Brain, label: 'Learn', desc: 'AI adapts to you', color: '#F472B6' },
    { icon: Zap, label: 'Quiz', desc: 'Test understanding', color: '#F59E0B' },
    { icon: TrendingUp, label: 'Improve', desc: 'Track progress', color: '#14B8A6' },
    { icon: Map, label: 'Roadmap', desc: 'Guided path ahead', color: '#A78BFA' },
  ]
  return (
    <section id="how-it-works" className="py-24 relative">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(167,139,250,0.06) 0%, transparent 50%)' }} />
      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="text-center mb-16">
          <motion.p variants={fadeUp} className="text-sm text-violet-400 font-semibold mb-2">WORKFLOW</motion.p>
          <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-white" style={{ fontFamily: 'Outfit' }}>How It Works</motion.h2>
        </motion.div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative">
          <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] h-[2px]"
            style={{ background: 'linear-gradient(90deg,#A78BFA,#F472B6,#F59E0B,#14B8A6,#A78BFA)' }} />
          {steps.map((s, i) => {
            const Icon = s.icon
            return (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.12 }}
                className="flex flex-col items-center text-center relative z-10 flex-1">
                <motion.div whileHover={{ scale: 1.1, rotate: 5 }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
                  style={{ background: `${s.color}18`, border: `1px solid ${s.color}40`, boxShadow: `0 0 24px ${s.color}20` }}>
                  <Icon size={24} style={{ color: s.color }} />
                </motion.div>
                <h3 className="text-sm font-bold text-white mb-1">{s.label}</h3>
                <p className="text-xs text-slate-500">{s.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Features() {
  const features = [
    { icon: MessageSquare, title: 'AI Chat Tutor', desc: 'Have natural conversations about any topic. The AI adapts its explanations to match your understanding level and learning style.', color: '#A78BFA' },
    { icon: Zap, title: 'Dynamic Quiz Generation', desc: 'Quizzes are generated from your actual conversation — testing what you discussed, not random textbook questions.', color: '#F59E0B' },
    { icon: Map, title: 'Personalized Roadmap', desc: 'Based on your quiz results and misconceptions, receive a step-by-step plan to achieve mastery.', color: '#14B8A6' },
  ]
  return (
    <section id="features" className="py-24 relative">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 70% 50%, rgba(244,114,182,0.06) 0%, transparent 50%)' }} />
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="text-center mb-16">
          <motion.p variants={fadeUp} className="text-sm text-pink-400 font-semibold mb-2">FEATURES</motion.p>
          <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-white" style={{ fontFamily: 'Outfit' }}>
            Everything You Need to <span className="gradient-text">Learn Smarter</span>
          </motion.h2>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div key={f.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="glass rounded-2xl p-6 group cursor-pointer transition-all"
                style={{ border: '1px solid rgba(167,139,250,0.1)' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ background: `${f.color}18`, border: `1px solid ${f.color}30` }}>
                  <Icon size={22} style={{ color: f.color }} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2" style={{ fontFamily: 'Outfit' }}>{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function ResultsSection() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let t = setInterval(() => setCount(p => p >= 94 ? (clearInterval(t), 94) : p + 1), 20)
    return () => clearInterval(t)
  }, [])
  return (
    <section id="results" className="py-24 relative">
      <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
          <motion.p variants={fadeUp} className="text-sm text-teal-400 font-semibold mb-2">RESULTS</motion.p>
          <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-white mb-12" style={{ fontFamily: 'Outfit' }}>
            Students See <span className="gradient-text-teal">Real Improvement</span>
          </motion.h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[{ val: `${count}%`, label: 'Concept Retention', sub: 'after 2 weeks' },
            { val: '3.2x', label: 'Faster Learning', sub: 'vs traditional methods' },
            { val: '89%', label: 'Student Satisfaction', sub: 'rate it excellent' }].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }} transition={{ delay: i * 0.15 }}
              className="glass rounded-2xl p-6">
              <p className="text-4xl font-bold gradient-text mb-2" style={{ fontFamily: 'Outfit' }}>{s.val}</p>
              <p className="text-sm text-white font-medium">{s.label}</p>
              <p className="text-xs text-slate-500 mt-1">{s.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="py-12 border-t border-[rgba(167,139,250,0.1)]">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Brain size={18} className="text-violet-400" />
          <span className="font-bold text-white" style={{ fontFamily: 'Outfit' }}>CortexAI</span>
        </div>
        <p className="text-xs text-slate-500">© 2026 CortexAI. Built for thinkers.</p>
        <div className="flex items-center gap-1">
          {[1,2,3,4,5].map(i => <Star key={i} size={14} className="text-amber-400 fill-amber-400" />)}
          <span className="text-xs text-slate-400 ml-2">Rated 4.9/5</span>
        </div>
      </div>
    </footer>
  )
}

export default function Landing() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="min-h-screen bg-bg stars-bg overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <Features />
      <ResultsSection />
      <Footer />
    </motion.div>
  )
}
