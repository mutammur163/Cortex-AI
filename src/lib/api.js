const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

function getToken() {
  return localStorage.getItem('cortex_token')
}

function extractErrorMessage(errBody, status) {
  const detail = errBody?.detail

  if (typeof detail === 'string' && detail.trim()) return detail

  // FastAPI / Pydantic validation errors: { detail: [{ loc, msg, type }, ...] }
  if (Array.isArray(detail) && detail.length) {
    const msgs = detail
      .map((d) => {
        if (typeof d === 'string') return d
        if (d && typeof d === 'object') return d.msg || d.message || JSON.stringify(d)
        return String(d)
      })
      .filter(Boolean)
    if (msgs.length) return msgs.join('\n')
  }

  if (detail && typeof detail === 'object') {
    if (typeof detail.message === 'string' && detail.message.trim()) return detail.message
    return JSON.stringify(detail)
  }

  if (typeof errBody?.message === 'string' && errBody.message.trim()) return errBody.message
  return `HTTP ${status}`
}

async function request(path, options = {}) {
  const token = getToken()
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    throw new Error(extractErrorMessage(errBody, res.status))
  }

  return res.json()
}

export const api = {
  // ── Auth ────────────────────────────────────────────
  register: (email, password, fullName, role = 'student') =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName, role }),
    }),

  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => request('/auth/me'),

  // ── Chat ────────────────────────────────────────────
  sendMessage: (message, userId) =>
    request('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, user_id: userId }),
    }),

  getChatHistory: (userId, limit = 20) =>
    request(`/chat/history/${userId}?limit=${limit}`),

  // ── Score ───────────────────────────────────────────
  getScore: (userId) =>
    request(`/score/${userId}`),

  updateScore: (userId, accuracy, clarity, consistency, confidence) =>
    request('/score/update', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, accuracy, clarity, consistency, confidence }),
    }),

  // ── Quiz ────────────────────────────────────────────
  generateQuiz: (history, numQuestions = 5, userId = null) =>
    request('/quiz/generate', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, history, num_questions: numQuestions }),
    }),

  // ── Cognitive Analysis (orchestration) ─────────────
  cognitiveAnalyze: ({
    userId = null,
    topic,
    question,
    correctAnswer,
    studentAnswer,
    studentExplanation,
    confidence,
    previousCortexScore = null,
  }) =>
    request('/cognitive/analyze', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        topic,
        question,
        correct_answer: correctAnswer,
        student_answer: studentAnswer,
        student_explanation: studentExplanation,
        confidence,
        previous_cortex_score: previousCortexScore,
      }),
    }),

  // ── Learning Insights ────────────────────────────────
  getLearningInsights: (userId, limit = 10) =>
    request(`/learning/insights/${userId}?limit=${limit}`),
}
