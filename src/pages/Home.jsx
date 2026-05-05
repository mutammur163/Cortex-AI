import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import PageContainer from '../components/layout/PageContainer'
import Card from '../components/layout/Card'
import SectionHeader from '../components/layout/SectionHeader'
import { BookOpen, Dumbbell, BarChart3, ArrowRight, Sparkles, Clock, ChevronRight } from 'lucide-react'

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

const quickActions = [
  {
    icon: BookOpen,
    title: 'Continue Learning',
    desc: 'Resume where you left off with your AI tutor',
    color: '#A78BFA',
    gradient: 'linear-gradient(135deg,rgba(167,139,250,0.15),rgba(244,114,182,0.1))',
    path: '/dashboard',
    tag: 'Last: Neural Networks',
  },
  {
    icon: Dumbbell,
    title: 'Start Practice',
    desc: 'Generate topic-specific quizzes to sharpen skills',
    color: '#14B8A6',
    gradient: 'linear-gradient(135deg,rgba(20,184,166,0.15),rgba(167,139,250,0.08))',
    path: '/practice',
    tag: '12 new questions',
  },
  {
    icon: BarChart3,
    title: 'View Insights',
    desc: 'Track your learning patterns and improvements',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg,rgba(245,158,11,0.15),rgba(244,114,182,0.08))',
    path: '/insights',
    tag: 'Score: 78 (+5)',
  },
]

const recentTopics = [
  { name: 'Neural Networks', progress: 72, time: '2h ago' },
  { name: 'Gradient Descent', progress: 85, time: 'Yesterday' },
  { name: 'Decision Trees', progress: 45, time: '3 days ago' },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <AppShell>
      <PageContainer>
        {/* Greeting */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="mb-10"
        >
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-violet-300 mb-4"
          >
            <Sparkles size={12} /> Welcome back
          </motion.div>
          <motion.h1
            variants={fadeUp}
            className="text-3xl font-bold text-white mb-2"
            style={{ fontFamily: 'Outfit', lineHeight: '1.2', letterSpacing: '-0.02em' }}
          >
            Good afternoon, <span className="gradient-text">Student</span> 👋
          </motion.h1>
          <motion.p variants={fadeUp} className="text-sm text-slate-400">
            Ready to continue your learning journey? Pick up where you left off.
          </motion.p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {quickActions.map((a, i) => {
            const Icon = a.icon
            return (
              <motion.div
                key={a.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  hover
                  onClick={() => navigate(a.path)}
                  className="relative overflow-hidden text-left"
                  style={{ border: `1px solid ${a.color}25` }}
                >
                  {/* Ambient orb */}
                  <div
                    className="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-10 pointer-events-none"
                    style={{ background: `radial-gradient(${a.color}, transparent)` }}
                  />
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center"
                      style={{ background: a.gradient, border: `1px solid ${a.color}30` }}
                    >
                      <Icon size={20} style={{ color: a.color }} />
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-1 rounded-md"
                      style={{ background: `${a.color}15`, color: a.color }}
                    >
                      {a.tag}
                    </span>
                  </div>
                  <h3
                    className="text-base font-bold text-white mb-1.5"
                    style={{ fontFamily: 'Outfit' }}
                  >
                    {a.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">{a.desc}</p>
                  <div
                    className="flex items-center gap-1 text-xs font-medium"
                    style={{ color: a.color }}
                  >
                    Open{' '}
                    <ArrowRight
                      size={12}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>

        {/* Recent Topics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <SectionHeader
            eyebrow="Activity"
            eyebrowColor="text-violet-400"
            title="Recent Topics"
            align="left"
            animate={false}
          />
          <div className="flex flex-col gap-3">
            {recentTopics.map((t) => (
              <motion.div
                key={t.name}
                whileHover={{ x: 4 }}
              >
                <Card
                  onClick={() => navigate('/dashboard')}
                  className="flex items-center gap-4"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background:
                        'linear-gradient(135deg,rgba(167,139,250,0.15),rgba(244,114,182,0.1))',
                    }}
                  >
                    <BookOpen size={16} className="text-violet-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${t.progress}%`,
                            background: 'linear-gradient(90deg,#A78BFA,#F472B6)',
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 shrink-0">{t.progress}%</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 shrink-0">
                    <Clock size={10} /> {t.time}
                  </div>
                  <ChevronRight size={16} className="text-slate-600 shrink-0" />
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </PageContainer>
    </AppShell>
  )
}
