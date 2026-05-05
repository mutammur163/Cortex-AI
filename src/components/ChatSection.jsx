import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send, Paperclip, X, FileText, Image as ImageIcon,
  Bot, User, Sparkles, ChevronDown
} from 'lucide-react'

const INITIAL_MESSAGES = [
  {
    id: 1, role: 'ai',
    content: "Hi! I'm Cortex, your AI learning tutor 🧠 What topic would you like to explore today? I can explain concepts, answer questions, and then quiz you to reinforce your learning.",
    time: 'Now'
  }
]

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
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
      <div className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed ${
        isAI ? 'chat-bubble-ai text-slate-200' : 'chat-bubble-user text-white'
      }`}>
        {msg.file && (
          <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-400">
            <FileText size={13} />
            <span>{msg.file}</span>
          </div>
        )}
        {msg.content}
        <p className={`text-[10px] mt-1.5 ${isAI ? 'text-violet-400/60' : 'text-pink-300/60'}`}>{msg.time}</p>
      </div>
    </motion.div>
  )
}

const AI_RESPONSES = [
  "Great question! Let me break this down step by step. This concept builds on foundational principles that connect multiple areas of your subject. Think of it like layers — each concept unlocks the next. \n\nThe key insight is: **understanding the 'why' before the 'how'** makes everything click faster. Want me to go deeper on any specific aspect?",
  "I see you're thinking about this from the right angle! Here's what most people miss: the connection between these ideas isn't linear — it's more like a web.\n\nLet's map it out together. First, consider the core principle, then we'll see how everything branches from it. Does this framing help?",
  "Excellent! You're building strong intuition here. Let me reinforce this with a concrete analogy:\n\nImagine you're designing a system from scratch. Every decision you make now affects what's possible later. This is exactly how this topic works — it's all about constraints and freedoms.\n\nShall we test your understanding with a quick quiz?",
]

let aiResponseIdx = 0

export default function ChatSection({ onGenerateQuiz }) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [file, setFile] = useState(null)
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const messagesEndRef = useRef(null)
  const containerRef = useRef(null)
  const fileInputRef = useRef(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })

  useEffect(() => { scrollToBottom() }, [messages, isTyping])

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
    setInput('')
    setFile(null)
    setIsTyping(true)

    await new Promise(r => setTimeout(r, 1400 + Math.random() * 800))
    setIsTyping(false)

    const aiMsg = {
      id: Date.now() + 1, role: 'ai',
      content: AI_RESPONSES[aiResponseIdx % AI_RESPONSES.length],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    aiResponseIdx++
    setMessages(prev => [...prev, aiMsg])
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
      <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(167,139,250,0.1)] shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#A78BFA,#F472B6)' }}>
              <Bot size={18} color="white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-teal-400 border-2 border-[#111827]" />
          </div>
          <div>
            <h2 className="font-semibold text-white text-sm">Cortex AI Tutor</h2>
            <p className="text-[11px] text-teal-400 font-medium">Online • Ready to teach</p>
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
        className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4 min-h-0"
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
      <div className="px-6 pb-4 shrink-0">
        <div className="flex items-end gap-3 glass rounded-2xl px-4 py-3 border border-[rgba(167,139,250,0.2)]">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center hover:bg-violet-500/10 text-slate-500 hover:text-violet-400 transition-colors"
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
            disabled={!input.trim() && !file}
            className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all"
            style={{
              background: (input.trim() || file) ? 'linear-gradient(135deg,#A78BFA,#F472B6)' : 'rgba(100,100,120,0.2)',
              opacity: (input.trim() || file) ? 1 : 0.5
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
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.01] active:scale-[0.99]"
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
