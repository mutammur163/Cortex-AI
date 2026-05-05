import { motion } from 'framer-motion'
import Sidebar from '../Sidebar'
import RightPanel from '../RightPanel'
import { useCognitive } from '../../context/CognitiveContext'

/**
 * AppShell — the 3-column layout used on all inner app pages.
 *
 * Layout: [Sidebar 260px] | [main flex-1] | [RightPanel 320px]
 *
 * The RightPanel is hidden below xl breakpoint automatically (handled inside RightPanel).
 * Pass `hideRight` to suppress RightPanel on a specific page.
 */
export default function AppShell({ children, hideRight = false }) {
  const { latestResult } = useCognitive()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid h-screen overflow-hidden grid-cols-[260px_1fr] xl:grid-cols-[260px_1fr_320px] grid-rows-1"
      style={{ backgroundColor: '#020617' }}
    >
      {/* Left Sidebar — fixed 260px */}
      <Sidebar />

      {/* Center — flexible */}
      <main className="flex flex-col h-full min-w-0 overflow-hidden relative">
        {/* Subtle ambient glow */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(ellipse at 40% 0%, rgba(167,139,250,0.05) 0%, transparent 55%)',
          }}
        />
        <div className="relative z-10 flex flex-col h-full min-w-0">
          {children}
        </div>
      </main>

      {/* Right Panel — fixed 320px, hidden below xl */}
      {!hideRight && <RightPanel latestCognitiveResult={latestResult} />}
    </motion.div>
  )
}
