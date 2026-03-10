'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { MessageCircle, BookOpen, Heart, TrendingUp, Calendar, Sparkles, ArrowUp, ArrowDown, Clock, Users } from 'lucide-react'
import { getMoodHistory, getDailyMessage, getUserStats } from '@/lib/api'

interface DashboardProps {
  onNavigate: (page: 'home' | 'chat' | 'journal' | 'community' | 'meditation' | 'burnout') => void
}

export default function DashboardHome({ onNavigate }: DashboardProps) {
  const [moodHistory, setMoodHistory] = useState<any[]>([])
  const [dailyMessage, setDailyMessage] = useState('')
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [historyData, messageData, statsData] = await Promise.all([
        getMoodHistory('anonymous', 7),
        getDailyMessage(),
        getUserStats('anonymous'),
      ])

      setMoodHistory(historyData.history || [])
      setDailyMessage(messageData.message)
      setStats(statsData)
    } catch (error) {
      console.error('Dashboard load error:', error)
    } finally {
      setLoading(false)
    }
  }

  // Process mood data for charts
  const moodTrendData = moodHistory.map((entry, index) => ({
    day: `Day ${index + 1}`,
    stress: entry.mood_data?.stress_level || 0,
    confidence: Math.round((entry.mood_data?.confidence || 0) * 100),
  }))

  const emotionCounts = moodHistory.reduce((acc: any, entry) => {
    const emotion = entry.mood_data?.emotion || 'Neutral'
    acc[emotion] = (acc[emotion] || 0) + 1
    return acc
  }, {})

  const emotionData = Object.entries(emotionCounts).map(([name, value]) => ({
    name,
    value,
  }))

  const COLORS = ['#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b']

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full"
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-primary-600" />
            </div>
            <span className="flex items-center text-sm font-medium text-green-600">
              <ArrowUp className="w-4 h-4 mr-1" />
              12%
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats?.total_interactions || 24}</h3>
          <p className="text-sm text-gray-600">Total Interactions</p>
          <p className="text-xs text-gray-400 mt-2">Increased from last month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <span className="flex items-center text-sm font-medium text-green-600">
              <ArrowUp className="w-4 h-4 mr-1" />
              8%
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats?.journal_entries || 10}</h3>
          <p className="text-sm text-gray-600">Journal Entries</p>
          <p className="text-xs text-gray-400 mt-2">On Discuss</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
            <span className="flex items-center text-sm font-medium text-green-600">
              <ArrowUp className="w-4 h-4 mr-1" />
              15%
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">12</h3>
          <p className="text-sm text-gray-600">Meditation Sessions</p>
          <p className="text-xs text-gray-400 mt-2">increased from last month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-pink-600" />
            </div>
            <span className="text-sm font-medium text-gray-600">7 days</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">2</h3>
          <p className="text-sm text-gray-600">Wellness Checks</p>
          <p className="text-xs text-gray-400 mt-2">Due today: Dec 3, 2024</p>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mood Trend Chart */}
        {moodHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Stress Level Trend</h3>
                <p className="text-sm text-gray-500">Weekly overview</p>
              </div>
              <div className="flex items-center space-x-2">
                <button className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">7D</button>
                <button className="px-3 py-1.5 text-xs font-medium bg-primary-50 text-primary-600 rounded-lg">30D</button>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={moodTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="stress" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Emotion Distribution */}
        {emotionData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Emotion Distribution</h3>
                <p className="text-sm text-gray-500">This week</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={emotionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {emotionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {/* Daily Message & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Message */}
        {dailyMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="lg:col-span-2 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl p-6 text-white shadow-lg"
          >
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Today's Wellness Message</h3>
                <p className="text-white/90 leading-relaxed">{dailyMessage}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
        >
          <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => onNavigate('chat')}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-primary-600" />
                </div>
                <span className="font-medium text-gray-700">Start Chat</span>
              </div>
              <ArrowUp className="w-4 h-4 text-gray-400 rotate-45 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('meditation')}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                </div>
                <span className="font-medium text-gray-700">Meditate</span>
              </div>
              <ArrowUp className="w-4 h-4 text-gray-400 rotate-45 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('burnout')}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                  <Heart className="w-5 h-5 text-pink-600" />
                </div>
                <span className="font-medium text-gray-700">Check Burnout</span>
              </div>
              <ArrowUp className="w-4 h-4 text-gray-400 rotate-45 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Empty State */}
      {moodHistory.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200"
        >
          <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <TrendingUp className="w-12 h-12 text-primary-600" />
          </div>
          <h3 className="text-2xl font-semibold mb-3 text-gray-900">Start Your Wellness Journey</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Begin chatting with Serenity to track your mood and see insights appear here!
          </p>
          <button
            onClick={() => onNavigate('chat')}
            className="px-8 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors shadow-lg"
          >
            Start Chatting
          </button>
        </motion.div>
      )}
    </div>
  )
}
