function getKey(userId) {
  return `cortex_chat_history_${userId}`
}

export function loadChatHistory(userId) {
  try {
    const raw = localStorage.getItem(getKey(userId))
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveChatHistory(userId, history) {
  try {
    localStorage.setItem(getKey(userId), JSON.stringify(history))
  } catch {
    // ignore
  }
}

export function addChatExchange(userId, message, response) {
  const history = loadChatHistory(userId)
  const item = {
    id: crypto.randomUUID(),
    message,
    response,
    timestamp: new Date().toISOString(),
  }
  const next = [...history, item].slice(-200)
  saveChatHistory(userId, next)
  return item
}

const STOPWORDS = new Set([
  'what', 'when', 'where', 'which', 'who', 'why', 'how', 'can', 'does', 'will',
  'would', 'could', 'should', 'have', 'this', 'that', 'with', 'from', 'they',
  'them', 'their', 'there', 'about', 'like', 'just', 'know', 'think', 'than',
  'only', 'into', 'over', 'also', 'back', 'after', 'then', 'most', 'very',
  'each', 'made', 'were', 'been', 'make', 'well', 'time', 'year', 'good', 'some',
  'come', 'these', 'could', 'state', 'take', 'many', 'want', 'here', 'much',
  'long', 'work', 'life', 'even', 'more', 'such', 'both', 'look', 'find', 'give',
  'does', 'using', 'used', 'explain', 'difference', 'between', 'example', 'examples',
  'mean', 'means', 'help', 'please', 'thanks', 'thank', 'hello', 'tell', 'your',
  'doing', 'done', 'sure', 'great', 'nice', 'okay', 'ok', 'yes', 'no', 'and',
  'but', 'for', 'are', 'was', 'had', 'has', 'the', 'use', 'way', 'get',
])

export function extractTopics(userId, limit = 8) {
  const history = loadChatHistory(userId)
  if (!history.length) return []

  const counts = {}
  history.forEach(({ message = '', response = '' }) => {
    const text = `${message} ${response}`.toLowerCase()
    const words = text.match(/[a-z]{4,}/g) || []
    words.forEach((w) => {
      if (STOPWORDS.has(w)) return
      counts[w] = (counts[w] || 0) + 1
    })
  })

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count], i) => ({
      topic: word.charAt(0).toUpperCase() + word.slice(1),
      severity: i < 2 ? 'high' : i < 4 ? 'medium' : 'low',
      score: Math.max(20, 100 - count * 5),
      count,
    }))

  return sorted
}
