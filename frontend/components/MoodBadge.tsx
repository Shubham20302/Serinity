'use client'

import { motion } from 'framer-motion'

interface MoodBadgeProps {
  mood: {
    emotion: string
    stress_level: number
    confidence: number
    sentiment: string
  }
}

const emotionColors: Record<string, { bg: string; text: string; emoji: string }> = {
  Happy: { bg: 'bg-yellow-100 dark:bg-yellow-900', text: 'text-yellow-800 dark:text-yellow-200', emoji: '😊' },
  Sad: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-200', emoji: '😢' },
  Anxious: { bg: 'bg-purple-100 dark:bg-purple-900', text: 'text-purple-800 dark:text-purple-200', emoji: '😰' },
  Angry: { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-200', emoji: '😠' },
  Calm: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-200', emoji: '😌' },
  Stressed: { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-800 dark:text-orange-200', emoji: '😓' },
  Hopeful: { bg: 'bg-teal-100 dark:bg-teal-900', text: 'text-teal-800 dark:text-teal-200', emoji: '🌟' },
  Lonely: { bg: 'bg-indigo-100 dark:bg-indigo-900', text: 'text-indigo-800 dark:text-indigo-200', emoji: '😔' },
  Grateful: { bg: 'bg-pink-100 dark:bg-pink-900', text: 'text-pink-800 dark:text-pink-200', emoji: '🙏' },
  Neutral: { bg: 'bg-gray-600', text: 'text-white', emoji: '😐' },
  Distressed: { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-200', emoji: '😰' },
}

export default function MoodBadge({ mood }: MoodBadgeProps) {
  const colors = emotionColors[mood.emotion] || emotionColors.Neutral
  const confidencePercentage = Math.round(mood.confidence * 100)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="inline-flex items-center space-x-3 bg-white dark:bg-gray-800 rounded-full px-5 py-3 shadow-lg border border-gray-200 dark:border-gray-700"
    >
      <div className={`${colors.bg} ${colors.text} rounded-full px-4 py-2 font-semibold text-sm flex items-center space-x-2`}>
        <span className="text-xl">{colors.emoji}</span>
        <span>{mood.emotion}</span>
      </div>

      <div className="flex flex-col items-start">
        <div className="text-xs text-white">
          Confidence: {confidencePercentage}%
        </div>
        <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${confidencePercentage}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full bg-primary-600"
          />
        </div>
      </div>

      <div className="flex flex-col items-start">
        <div className="text-xs text-white">
          Stress: {mood.stress_level}/10
        </div>
        <div className="flex space-x-0.5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className={`w-2 h-4 rounded-sm ${
                i < mood.stress_level
                  ? mood.stress_level < 4
                    ? 'bg-green-500'
                    : mood.stress_level < 7
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                  : 'bg-gray-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
