import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send, Paperclip, X, FileText, Image as ImageIcon,
  Bot, User, Sparkles, ChevronDown
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext.jsx'
import { addChatExchange, loadChatHistory } from '../lib/chatStore'

function getGuestUserId() {
  const key = 'cortex_guest_user_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-4">
      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
        style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
        <Bot size={15} color="white" />
      </div>
      <div className="chat-bubble-ai px-4 py-3 flex items-center gap-1.5">
        <span className="typing-dot w-2 h-2 rounded-full bg-violet-400 inline-block" />
        <span className="typing-dot w-2 h-2 rounded-full bg-violet-400 inline-block" />
        <span className="typing-dot w-2 h-2 rounded-full bg-violet-400 inline-block" />
      </div>
    </div>
  )
}

function Message({ msg }) {
  const isAI = msg.role === 'ai'
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`flex items-start gap-3 ${!isAI ? 'flex-row-reverse' : ''}`}
    >
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
        isAI
          ? 'bg-gradient-to-br from-violet-500 to-pink-500'
          : 'bg-gradient-to-br from-teal-500 to-violet-500'
      }`}>
        {isAI ? <Bot size={15} color="white" /> : <User size={15} color="white" />}
      </div>
      <div className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed ${
        isAI ? 'chat-bubble-ai text-slate-200' : 'chat-bubble-user text-white'
      }`}>
        {msg.file && (
          <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-400">
            <FileText size={13} />
            <span>{msg.file}</span>
          </div>
        )}
        {/* Render newlines */}
        {msg.content.split('\n').map((line, i) => (
          <span key={i}>{line}{i < msg.content.split('\n').length - 1 && <br />}</span>
        ))}
        <p className={`text-[10px] mt-1.5 ${isAI ? 'text-violet-400/60' : 'text-pink-300/60'}`}>{msg.time}</p>
      </div>
    </motion.div>
  )
}

const INITIAL_MESSAGE = {
  id: 1, role: 'ai',
  content: "Hi! I'm Cortex, your AI learning tutor 🧠 What topic would you like to explore today? I can explain concepts, answer questions, and then quiz you to reinforce your learning.",
  time: 'Now'
}

export default function ChatSection({ onGenerateQuiz }) {
  const { user } = useAuth()
  const [messages, setMessages] = useState([INITIAL_MESSAGE])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [file, setFile] = useState(null)
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const [historyLoaded, setHistoryLoaded] = useState(false)
  const messagesEndRef = useRef(null)
  const containerRef = useRef(null)
  const fileInputRef = useRef(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  useEffect(() => { scrollToBottom() }, [messages, isTyping])

  // Load chat history on mount
  useEffect(() => {
    if (historyLoaded) return
    const effectiveUserId = user?.id || getGuestUserId()

    const local = loadChatHistory(effectiveUserId)
    if (local.length > 0) {
      const historyMsgs = []
      local.forEach(h => {
        historyMsgs.push({
          id: `u-${h.id}`, role: 'user',
          content: h.message,
          time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })
        historyMsgs.push({
          id: `a-${h.id}`, role: 'ai',
          content: h.response,
          time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })
      })
      setMessages([INITIAL_MESSAGE, ...historyMsgs])
      setHistoryLoaded(true)
      return
    }

    if (!user) {
      setHistoryLoaded(true)
      return
    }

    api.getChatHistory(user.id)
      .then(data => {
        if (data.history && data.history.length > 0) {
          const historyMsgs = []
          data.history.forEach(h => {
            historyMsgs.push({
              id: `u-${h.id}`, role: 'user',
              content: h.message,
              time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            })
            historyMsgs.push({
              id: `a-${h.id}`, role: 'ai',
              content: h.response,
              time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            })
          })
          setMessages([INITIAL_MESSAGE, ...historyMsgs])
        }
        setHistoryLoaded(true)
      })
      .catch(() => setHistoryLoaded(true))
  }, [user])

  const handleScroll = () => {
    if (!containerRef.current) return
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100)
  }

  const sendMessage = async () => {
    if (!input.trim() && !file) return
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    const userMsg = {
      id: Date.now(), role: 'user',
      content: input || (file ? `Uploaded: ${file.name}` : ''),
      file: file?.name,
      time: now
    }
    setMessages(prev => [...prev, userMsg])
    const sentText = input
    setInput('')
    setFile(null)
    setIsTyping(true)

    try {
      const effectiveUserId = user?.id || getGuestUserId()
      const data = await api.sendMessage(sentText, effectiveUserId)
      addChatExchange(effectiveUserId, sentText, data.response)
      setIsTyping(false)
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'ai',
        content: data.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
    } catch (err) {
      const effectiveUserId = user?.id || getGuestUserId()
      addChatExchange(
        effectiveUserId,
        sentText,
        `Sorry, I encountered an error: ${err.message}. Please try again.`
      )
      setIsTyping(false)
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'ai',
        content: `Sorry, I encountered an error: ${err.message}. Please try again.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (f) setFile(f)
  }

  const msgCount = messages.filter(m => m.role === 'user').length

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-[rgba(167,139,250,0.1)] shrink-0">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
              <Bot size={18} color="white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-teal-400 border-2 border-[#111827]" />
          </div>
          <div>
            <h2 className="font-semibold text-white text-sm">Cortex AI Tutor</h2>
            <p className="text-[11px] text-teal-400 font-medium">
              {user ? `Online • ${user.full_name || user.email}` : 'Online • Ready to teach'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 bg-slate-800/60 px-3 py-1.5 rounded-full">
            {msgCount} exchange{msgCount !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-3 min-h-0"
      >
        {messages.map(msg => <Message key={msg.id} msg={msg} />)}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to bottom */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToBottom}
            className="absolute bottom-32 right-8 w-8 h-8 rounded-full flex items-center justify-center glass border border-violet-500/30 text-violet-400"
          >
            <ChevronDown size={16} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* File preview */}
      <AnimatePresence>
        {file && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-6 mb-2"
          >
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl glass border border-violet-500/20 text-sm">
              {file.type.startsWith('image') ? <ImageIcon size={14} className="text-violet-400" /> : <FileText size={14} className="text-violet-400" />}
              <span className="text-slate-300 flex-1 truncate text-xs">{file.name}</span>
              <button onClick={() => setFile(null)}><X size={14} className="text-slate-500 hover:text-red-400" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="px-6 py-4 shrink-0 border-t border-[rgba(167,139,250,0.1)]">
        <div className="flex items-end gap-3 glass rounded-2xl px-4 py-3 border border-[rgba(167,139,250,0.2)]">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center hover:bg-violet-500/10 text-slate-500 hover:text-violet-400 transition-colors"
          >
            <Paperclip size={18} />
          </button>
          <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFile} />

          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask anything… or paste a problem to solve together"
            rows={1}
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 resize-none focus:outline-none leading-relaxed"
            style={{ maxHeight: 120 }}
          />

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={sendMessage}
            disabled={(!input.trim() && !file) || isTyping}
            className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all"
            style={{
              background: (input.trim() || file) ? 'linear-gradient(135deg,#A78BFA,#F472B6)' : 'rgba(100,100,120,0.2)',
              opacity: (input.trim() || file) && !isTyping ? 1 : 0.5
            }}
          >
            <Send size={16} color="white" />
          </motion.button>
        </div>

        {/* Generate Quiz CTA */}
        {msgCount >= 1 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3"
          >
            <button
              onClick={onGenerateQuiz}
              className="w-full flex items-center justify-center gap-2 h-10 rounded-xl font-semibold text-sm transition-all hover:scale-[1.01] active:scale-[0.99]"
              style={{ background: 'linear-gradient(135deg,rgba(167,139,250,0.2),rgba(244,114,182,0.15))', border:'1px solid rgba(167,139,250,0.3)', color:'#A78BFA' }}
            >
              <Sparkles size={15} />
              Generate Quiz from Conversation
            </button>
          </motion.div>
        )}
      </div>
    </div>
  )
}
