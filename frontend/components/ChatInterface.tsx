'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic, MicOff, Loader2, AlertTriangle } from 'lucide-react'
import { sendChatMessage, ChatMessage, ChatResponse } from '@/lib/api'
import MoodBadge from './MoodBadge'
import CrisisAlert from './CrisisAlert'

export default function ChatInterface() {
  const [messages, setMessages] = useState<Array<ChatMessage & { mood?: any, timestamp?: string }>>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentMood, setCurrentMood] = useState<any>(null)
  const [crisisAlert, setCrisisAlert] = useState<any>(null)
  const [isListening, setIsListening] = useState(false)
  const [enableTTS, setEnableTTS] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    // Initialize speech recognition if available
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInput(transcript)
        setIsListening(false)
      }

      recognitionRef.current.onerror = () => {
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Voice input is not supported in your browser')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage: ChatMessage = {
      role: 'user',
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)
    setCrisisAlert(null)

    try {
      const response: ChatResponse = await sendChatMessage(
        userMessage.content,
        messages.map(m => ({ role: m.role, content: m.content }))
      )

      // Check for crisis alert
      if (response.risk_alert?.risk_detected) {
        setCrisisAlert(response.risk_alert)
      }

      // Update current mood
      setCurrentMood(response.mood)

      // Add assistant message
      const assistantMessage: ChatMessage & { mood?: any, timestamp?: string } = {
        role: 'assistant',
        content: response.response,
        mood: response.mood,
        timestamp: response.timestamp,
      }

      setMessages((prev) => [...prev, assistantMessage])

      // Text-to-speech for assistant response
      if (enableTTS && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(response.response)
        utterance.rate = 0.9
        utterance.pitch = 1.1
        window.speechSynthesis.speak(utterance)
      }
    } catch (error) {
      console.error('Chat error:', error)
      
      // Check if it's an axios error with response
      let errorContent = "I'm having trouble connecting right now. Please try again in a moment."
      
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as any
        if (axiosError.response?.status === 429) {
          errorContent = "⚠️ API Quota Exceeded\n\nThe free tier Gemini API allows 20 requests per day, and the limit has been reached. The quota will reset tomorrow. \n\nOptions:\n• Wait until tomorrow for free tier reset\n• Upgrade your API plan at https://ai.google.dev/pricing\n• Some features like daily messages may still work!"
        } else if (axiosError.response?.data?.detail) {
          errorContent = `Error: ${axiosError.response.data.detail}`
        }
      }
      
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: errorContent,
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Format message content with bold for important terms
  const formatMessageContent = (content: string) => {
    const lines = content.split('\n')
    
    return lines.map((line, lineIndex) => {
      // Patterns to highlight with bold
      const importantTerms = [
        'breathing exercise', 'meditation', 'mindfulness', 'self-care', 
        'professional help', 'therapist', 'counselor', 'important', 
        'remember', 'note', 'warning', 'crisis', 'emergency', 'helpline',
        'technique', 'practice', 'support', 'reach out'
      ]
      
      // Create a regex that matches any of these terms (case insensitive)
      const pattern = new RegExp(`\\b(${importantTerms.join('|')})\\b`, 'gi')
      
      const parts = line.split(pattern)
      const formatted = parts.map((part, i) => {
        // Check if this part matches any important term
        if (importantTerms.some(term => term.toLowerCase() === part.toLowerCase())) {
          return <strong key={i} className="font-bold text-primary-700">{part}</strong>
        }
        return <span key={i}>{part}</span>
      })
      
      return (
        <span key={lineIndex}>
          {formatted}
          {lineIndex < lines.length - 1 && <br />}
        </span>
      )
    })
  }

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h2 className="text-3xl font-display font-bold text-gray-900 mb-2">
          Chat with Serenity
        </h2>
        <p className="text-gray-600">
          Share your thoughts and feelings. I'm here to listen and support you.
        </p>
        {currentMood && (
          <div className="mt-4">
            <MoodBadge mood={currentMood} />
          </div>
        )}
      </motion.div>

      {/* Crisis Alert */}
      <AnimatePresence>
        {crisisAlert && (
          <CrisisAlert alert={crisisAlert} onClose={() => setCrisisAlert(null)} />
        )}
      </AnimatePresence>

      {/* Chat Messages */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 min-h-[500px] max-h-[600px] overflow-y-auto">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center mb-6"
            >
              <span className="text-4xl">💙</span>
            </motion.div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900">Welcome to Serenity</h3>
            <p className="text-gray-600 max-w-md">
              I'm here to provide emotional support and guidance. Feel free to share whatever is on your mind.
            </p>
            <div className="mt-6 space-y-2">
              <p className="text-sm text-gray-600">You can talk about:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['Stress', 'Anxiety', 'Loneliness', 'Academic pressure', 'Life challenges'].map((topic) => (
                  <button
                    key={topic}
                    onClick={() => setInput(`I'm feeling ${topic.toLowerCase()}...`)}
                    className="px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm hover:bg-primary-200 transition-colors"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                  message.role === 'user'
                    ? 'bg-primary-600 text-white font-semibold shadow-sm'
                    : 'bg-gray-50 border border-gray-200 text-gray-900'
                }`}
              >
                <p className={`whitespace-pre-wrap ${message.role === 'assistant' ? 'font-medium leading-relaxed' : ''}`}>
                  {message.role === 'assistant' ? formatMessageContent(message.content) : message.content}
                </p>
                {message.mood && (
                  <div className="mt-2 pt-2 border-t border-gray-300 dark:border-gray-600 text-xs opacity-75">
                    Detected: {message.mood.emotion} ({Math.round(message.mood.confidence * 100)}% confident)
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-2">
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={enableTTS}
              onChange={(e) => setEnableTTS(e.target.checked)}
              className="rounded border-gray-300"
            />
            <span className="text-gray-700">Enable voice responses</span>
          </label>
        </div>
        <div className="flex items-end space-x-3">
          <button
            onClick={toggleVoiceInput}
            className={`p-3 rounded-xl transition-all ${
              isListening
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-primary-500 text-white hover:bg-primary-600'
            }`}
            title={isListening ? 'Stop listening' : 'Voice input'}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message here..."
            rows={3}
            className="flex-1 resize-none bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="p-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>

        <p className="text-xs text-gray-200 mt-3 text-center">
          Press Enter to send • Shift+Enter for new line • Click mic for voice input
        </p>
      </div>
    </div>
  )
}
