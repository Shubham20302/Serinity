import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface MoodData {
  emotion: string
  stress_level: number
  confidence: number
  sentiment: string
}

export interface RiskAlert {
  risk_detected: boolean
  severity: string
  reason: string
  helplines?: Array<{
    name: string
    number: string
    hours: string
  }>
}

export interface ChatResponse {
  response: string
  mood: MoodData
  risk_alert: RiskAlert | null
  timestamp: string
}

export interface JournalEntry {
  _id?: string
  user_id: string
  title: string
  content: string
  insights?: any
  timestamp: string
}

export interface CommunityPost {
  _id?: string
  content: string
  anonymous_id: string
  timestamp: string
  reactions: Record<string, number>
}

export interface BurnoutPrediction {
  risk_level: string
  risk_score: number
  recommendation: string
  warning_signs: string[]
}

// API Functions
export async function sendChatMessage(
  message: string,
  conversationHistory: ChatMessage[] = [],
  userId: string = 'anonymous'
): Promise<ChatResponse> {
  const response = await api.post('/api/chat', {
    message,
    conversation_history: conversationHistory,
    user_id: userId,
  })
  return response.data
}

export async function analyzeMood(text: string, userId: string = 'anonymous'): Promise<MoodData> {
  const response = await api.post('/api/analyze-mood', {
    text,
    user_id: userId,
  })
  return response.data
}

export async function getMoodHistory(userId: string = 'anonymous', days: number = 7) {
  const response = await api.get(`/api/mood-history/${userId}?days=${days}`)
  return response.data
}

export async function createJournalEntry(
  content: string,
  title: string = 'Untitled',
  userId: string = 'anonymous'
): Promise<JournalEntry> {
  const response = await api.post('/api/journal', {
    user_id: userId,
    title,
    content,
  })
  return response.data
}

export async function getJournalEntries(userId: string = 'anonymous', limit: number = 10) {
  const response = await api.get(`/api/journal/${userId}?limit=${limit}`)
  return response.data
}

export async function generateMeditation(emotion: string, userId: string = 'anonymous') {
  const response = await api.post('/api/meditation', {
    text: emotion,
    user_id: userId,
  })
  return response.data
}

export async function createCommunityPost(content: string, userId: string = 'anonymous') {
  const response = await api.post('/api/community/post', {
    content,
    user_id: userId,
  })
  return response.data
}

export async function getCommunityPosts(limit: number = 20, skip: number = 0) {
  const response = await api.get(`/api/community/posts?limit=${limit}&skip=${skip}`)
  return response.data
}

export async function predictBurnout(data: {
  study_hours: number
  sleep_hours: number
  assignments_pending: number
  has_extracurriculars: boolean
  user_id?: string
}): Promise<BurnoutPrediction> {
  const response = await api.post('/api/burnout/predict', data)
  return response.data
}

export async function getDailyMessage() {
  const response = await api.get('/api/daily-message')
  return response.data
}

export async function getUserStats(userId: string = 'anonymous') {
  const response = await api.get(`/api/stats/${userId}`)
  return response.data
}

export default api
