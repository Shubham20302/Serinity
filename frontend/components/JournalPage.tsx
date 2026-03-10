'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Plus, Sparkles, Calendar, Loader2 } from 'lucide-react'
import { createJournalEntry, getJournalEntries, JournalEntry } from '@/lib/api'
import { format } from 'date-fns'

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [showEditor, setShowEditor] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null)

  useEffect(() => {
    loadEntries()
  }, [])

  const loadEntries = async () => {
    try {
      const data = await getJournalEntries('anonymous', 20)
      setEntries(data.entries || [])
    } catch (error) {
      console.error('Failed to load journal entries:', error)
    }
  }

  const handleSubmit = async () => {
    if (!content.trim()) return

    setLoading(true)
    try {
      const newEntry = await createJournalEntry(content, title || 'Untitled', 'anonymous')
      setEntries([newEntry, ...entries])
      setTitle('')
      setContent('')
      setShowEditor(false)
    } catch (error) {
      console.error('Failed to create journal entry:', error)
      alert('Failed to save entry. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-display font-bold text-gray-900 mb-2">
              Your Journal
            </h2>
            <p className="text-gray-600">
              Reflect on your thoughts and receive AI-powered insights
            </p>
          </div>
          <button
            onClick={() => setShowEditor(!showEditor)}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Entry</span>
          </button>
        </div>
      </motion.div>

      {/* Journal Editor */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-8"
          >
            <h3 className="text-xl font-semibold mb-4 flex items-center text-gray-900">
              <BookOpen className="w-5 h-5 mr-2 text-primary-600" />
              Write Your Entry
            </h3>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Entry title (optional)"
              className="w-full px-4 py-3 bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-xl mb-4 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind today? Write freely..."
              rows={10}
              className="w-full px-4 py-3 bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-xl mb-4 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowEditor(false)
                  setTitle('')
                  setContent('')
                }}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || !content.trim()}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Save & Analyze</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Journal Entries */}
      <div className="grid grid-cols-1 gap-6">
        {entries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200"
          >
            <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-2xl font-semibold mb-3 text-gray-900">Start Your First Entry</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Journaling helps you process emotions and gain clarity. Our AI will provide insights on each entry.
            </p>
            <button
              onClick={() => setShowEditor(true)}
              className="px-8 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all"
            >
              Write First Entry
            </button>
          </motion.div>
        ) : (
          entries.map((entry, index) => (
            <motion.div
              key={entry._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-6 shadow- sm border border-gray-200 hover:shadow-md transition-all cursor-pointer"
              onClick={() => setSelectedEntry(selectedEntry?._id === entry._id ? null : entry)}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{entry.title}</h3>
                  <p className="text-sm text-gray-200 flex items-center mt-1">
                    <Calendar className="w-4 h-4 mr-1" />
                    {format(new Date(entry.timestamp), 'MMMM d, yyyy • h:mm a')}
                  </p>
                </div>
                {entry.insights && (
                  <div className="flex items-center space-x-2">
                    {entry.insights.dominant_emotions?.slice(0, 3).map((emotion: string, i: number) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium"
                      >
                        {emotion}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <p className="text-gray-700 mb-4 line-clamp-3">
                {entry.content}
              </p>

              {selectedEntry?._id === entry._id && entry.insights && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                >
                  <div className="bg-primary-50 rounded-xl p-4">
                    <h4 className="font-semibold mb-2 flex items-center">
                      <Sparkles className="w-4 h-4 mr-2 text-primary-600" />
                      AI Insights
                    </h4>
                    <p className="text-sm text-gray-700 mb-3">
                      {entry.insights.insight}
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-200">Stress Level:</span>
                        <span className="ml-2 font-semibold">{entry.insights.stress_level}/10</span>
                      </div>
                      <div>
                        <span className="text-gray-200">Sentiment:</span>
                        <span className="ml-2 font-semibold capitalize">{entry.insights.sentiment}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
