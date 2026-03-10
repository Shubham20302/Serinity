'use client'

import { motion } from 'framer-motion'
import { X, Phone, ExternalLink } from 'lucide-react'

interface CrisisAlertProps {
  alert: {
    risk_detected: boolean
    severity: string
    reason: string
    helplines?: Array<{
      name: string
      number: string
      hours: string
    }>
  }
  onClose: () => void
}

export default function CrisisAlert({ alert, onClose }: CrisisAlertProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <motion.div
        className="breathe bg-gradient-to-br from-rose-50 to-orange-50 dark:from-rose-900/30 dark:to-orange-900/30 rounded-3xl shadow-2xl border-2 border-rose-300 dark:border-rose-700 max-w-2xl w-full p-8 relative"
        initial={{ y: -50 }}
        animate={{ y: 0 }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-rose-200 dark:hover:bg-rose-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Phone className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-display font-bold text-rose-900 dark:text-rose-100 mb-2">
            Your Safety Matters
          </h2>
          <p className="text-lg text-rose-800 dark:text-rose-200">
            I'm concerned about what you've shared. Please reach out for immediate support.
          </p>
        </div>

        {alert.helplines && alert.helplines.length > 0 && (
          <div className="space-y-3 mb-6">
            <h3 className="font-semibold text-rose-900 dark:text-rose-100 mb-3">
              🇮🇳 Crisis Helplines (India)
            </h3>
            {alert.helplines.map((helpline, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-lg">{helpline.name}</h4>
                    <p className="text-sm text-gray-600">{helpline.hours}</p>
                  </div>
                  <a
                    href={`tel:${helpline.number}`}
                    className="flex items-center space-x-2 px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span className="font-semibold">{helpline.number}</span>
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-4">
          <h4 className="font-semibold mb-2 flex items-center">
            <span className="mr-2">💙</span>
            Remember:
          </h4>
          <ul className="space-y-1 text-sm text-gray-700">
            <li>• You are not alone in this</li>
            <li>• These feelings can be temporary</li>
            <li>• Professional help is available 24/7</li>
            <li>• Your life has value and meaning</li>
          </ul>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-gray-700 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors"
          >
            Close
          </button>
          <a
            href="https://www.healthcollective.in/resources/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 px-6 py-3 bg-rose-500 text-white rounded-xl font-semibold hover:bg-rose-600 transition-colors flex items-center justify-center space-x-2"
          >
            <span>More Resources</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </motion.div>
    </motion.div>
  )
}
