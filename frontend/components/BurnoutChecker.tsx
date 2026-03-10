'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, AlertTriangle, CheckCircle, Info, Loader2 } from 'lucide-react'
import { predictBurnout } from '@/lib/api'

export default function BurnoutChecker() {
  const [formData, setFormData] = useState({
    study_hours: 6,
    sleep_hours: 7,
    assignments_pending: 3,
    has_extracurriculars: false,
  })
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const prediction = await predictBurnout({
        ...formData,
        user_id: 'anonymous',
      })
      setResult(prediction)
    } catch (error) {
      console.error('Burnout prediction failed:', error)
      alert('Failed to analyze burnout risk. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const riskLevelConfig = {
    Low: {
      color: 'from-green-500 to-emerald-500',
      icon: CheckCircle,
      message: 'You\'re managing well!',
    },
    Medium: {
      color: 'from-yellow-500 to-orange-500',
      icon: Info,
      message: 'Watch out for warning signs',
    },
    High: {
      color: 'from-red-500 to-rose-500',
      icon: AlertTriangle,
      message: 'Take action now',
    },
  }

  const config = result ? riskLevelConfig[result.risk_level as keyof typeof riskLevelConfig] : null
  const Icon = config?.icon

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h2 className="text-3xl font-display font-bold text-gray-900 mb-2">
          Burnout Risk Assessment
        </h2>
        <p className="text-gray-600">
          Student-focused burnout prediction with personalized recommendations
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6 shadow-xl"
        >
          <h3 className="text-xl font-semibold mb-6 flex items-center text-gray-900">
            <Activity className="w-5 h-5 mr-2 text-primary-600" />
            Your Current Schedule
          </h3>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Study Hours */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900">
                Study Hours per Day: {formData.study_hours}h
              </label>
              <input
                type="range"
                min="0"
                max="16"
                step="0.5"
                value={formData.study_hours}
                onChange={(e) => setFormData({ ...formData, study_hours: parseFloat(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0h</span>
                <span>8h</span>
                <span>16h</span>
              </div>
            </div>

            {/* Sleep Hours */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900">
                Sleep Hours per Night: {formData.sleep_hours}h
              </label>
              <input
                type="range"
                min="3"
                max="12"
                step="0.5"
                value={formData.sleep_hours}
                onChange={(e) => setFormData({ ...formData, sleep_hours: parseFloat(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>3h</span>
                <span>7.5h</span>
                <span>12h</span>
              </div>
            </div>

            {/* Assignments Pending */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900">
                Pending Assignments Load: {formData.assignments_pending}/5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={formData.assignments_pending}
                onChange={(e) => setFormData({ ...formData, assignments_pending: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Light (1)</span>
                <span>Medium (3)</span>
                <span>Heavy (5)</span>
              </div>
            </div>

            {/* Extracurriculars */}
            <div>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.has_extracurriculars}
                  onChange={(e) => setFormData({ ...formData, has_extracurriculars: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm font-medium">
                  I participate in extracurricular activities
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <span>Analyze Burnout Risk</span>
              )}
            </button>
          </form>
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6 shadow-xl"
        >
          {!result ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mb-6 animate-float">
                <Activity className="w-12 h-12 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Ready to Assess</h3>
              <p className="text-gray-600 max-w-sm">
                Fill in your current schedule on the left and click "Analyze" to get your personalized burnout risk assessment.
              </p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Risk Level */}
              <div className={`bg-gradient-to-r ${config?.color} rounded-2xl p-6 text-white`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white">{result.risk_level} Risk</h3>
                    <p className="text-white/90">{config?.message}</p>
                  </div>
                  {Icon && <Icon className="w-12 h-12" />}
                </div>
                <div className="relative h-3 bg-white/30 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.risk_score}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="absolute h-full bg-white"
                  />
                </div>
                <p className="text-sm text-white/90 mt-2">
                  Risk Score: {result.risk_score}/100
                </p>
              </div>

              {/* Recommendation */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-5">
                <h4 className="font-semibold mb-3 flex items-center">
                  <Info className="w-5 h-5 mr-2 text-primary-600" />
                  Personalized Recommendation
                </h4>
                <p className="text-gray-700 leading-relaxed">
                  {result.recommendation}
                </p>
              </div>

              {/* Warning Signs */}
              {result.warning_signs && result.warning_signs.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl p-5">
                  <h4 className="font-semibold mb-3 flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-yellow-600" />
                    Warning Signs Detected
                  </h4>
                  <ul className="space-y-2">
                    {result.warning_signs.map((sign: string, index: number) => (
                      <li key={index} className="flex items-start text-sm text-gray-700">
                        <span className="mr-2">•</span>
                        <span>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={() => setResult(null)}
                className="w-full px-6 py-3 bg-gray-700 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors"
              >
                Check Again
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Info Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8 bg-white rounded-xl p-6 shadow-sm border border-gray-200"
      >
        <h3 className="font-semibold mb-3 text-gray-900">About Burnout Assessment</h3>
        <p className="text-sm text-gray-700 mb-3">
          This AI-powered tool analyzes your study patterns, sleep habits, and workload to predict burnout risk.
          It's designed specifically for students to help identify early warning signs.
        </p>
        <p className="text-sm text-gray-700">
          <strong>Remember:</strong> This is a screening tool, not a diagnosis. If you're experiencing severe stress
          or symptoms of burnout, please reach out to a mental health professional.
        </p>
      </motion.div>
    </div>
  )
}
