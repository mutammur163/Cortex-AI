import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, MessageSquare, User, Bot, ChevronRight } from 'lucide-react'
import AppShell from '../components/layout/AppShell'
import PageContainer from '../components/layout/PageContainer'
import { api } from '../lib/api'
import { loadChatHistory } from '../lib/chatStore'
import Card from '../components/layout/Card'

function getGuestUserId() {
  const key = 'cortex_guest_user_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const userId = getGuestUserId()
        let items = []
        try {
          const data = await api.getChatHistory(userId, 50)
          items = data.history || []
        } catch {
          items = []
        }
        if (!items.length) {
          items = loadChatHistory(userId)
        }
        setHistory(items)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchHistory()
  }, [])

  return (
    <AppShell>
      <PageContainer>
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)' }}
          >
            <Clock size={20} color="white" />
          </div>
          <div>
            <h1
              className="text-2xl font-semibold text-white"
              style={{ fontFamily: 'Outfit', lineHeight: '1.2' }}
            >
              Chat History
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Your past conversations with the AI tutor
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Messages', value: history.length, icon: MessageSquare },
            { label: 'User Messages', value: history.filter(h => h.message).length, icon: User },
            { label: 'AI Responses', value: history.filter(h => h.response).length, icon: Bot },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="text-center">
                <stat.icon size={16} className="text-violet-400 mb-2 inline-block" />
                <p className="text-xl font-bold text-white">{stat.value}</p>
                <p className="text-[11px] text-slate-500">{stat.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* History List */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">Loading history…</div>
        ) : error ? (
          <div className="text-center py-12 text-amber-400 text-sm">
            ⚠️ Could not load history: {error}
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare size={40} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No chat history yet.</p>
            <p className="text-slate-500 text-xs mt-1">Start a conversation in AI Chat!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {history.map((item, i) => (
              <motion.div
                key={item.id || i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: 'linear-gradient(135deg,#14B8A6,#A78BFA)' }}>
                      <User size={13} color="white" />
                    </div>
                    <p className="text-sm text-slate-200 flex-1">{item.message}</p>
                  </div>

                  <div className="flex items-start gap-3 pl-10">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
                      <Bot size={13} color="white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-300 whitespace-pre-wrap">{item.response}</p>
                      {item.timestamp && (
                        <p className="text-[10px] text-slate-500 mt-2">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </PageContainer>
    </AppShell>
  )
}
