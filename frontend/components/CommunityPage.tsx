'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Plus, Heart, ThumbsUp, MessageCircle, Send, Loader2 } from 'lucide-react'
import { getCommunityPosts, createCommunityPost, CommunityPost } from '@/lib/api'
import { formatDistanceToNow } from 'date-fns'

export default function CommunityPage() {
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [showPostEditor, setShowPostEditor] = useState(false)
  const [newPostContent, setNewPostContent] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadPosts()
  }, [])

  const loadPosts = async () => {
    try {
      const data = await getCommunityPosts(30, 0)
      setPosts(data.posts || [])
    } catch (error) {
      console.error('Failed to load posts:', error)
    }
  }

  const handleCreatePost = async () => {
    if (!newPostContent.trim() || loading) return

    setLoading(true)
    try {
      const result = await createCommunityPost(newPostContent, 'anonymous')
      if (result.success) {
        setPosts([result.post, ...posts])
        setNewPostContent('')
        setShowPostEditor(false)
      } else {
        alert(result.message || 'Post could not be published')
      }
    } catch (error) {
      console.error('Failed to create post:', error)
      alert('Failed to publish post. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const reactions = [
    { icon: Heart, label: 'Hug', color: 'text-pink-500' },
    { icon: ThumbsUp, label: 'Thanks', color: 'text-blue-500' },
    { icon: MessageCircle, label: 'Same', color: 'text-green-500' },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-display font-bold text-gray-900 mb-2">
              Anonymous Community
            </h2>
            <p className="text-gray-600">
              Share your thoughts anonymously in a safe, supportive space
            </p>
          </div>
          <button
            onClick={() => setShowPostEditor(!showPostEditor)}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Share</span>
          </button>
        </div>

        {/* Guidelines */}
        <div className="bg-primary-50 rounded-xl p-4 mb-6 border border-primary-200">
          <h3 className="font-semibold mb-2 flex items-center text-sm">
            <Users className="w-4 h-4 mr-2 text-primary-600" />
            Community Guidelines
          </h3>
          <p className="text-xs text-gray-700">
            Be kind • Respect others • No bullying or hate speech • Support, don't diagnose • AI moderated for safety
          </p>
        </div>
      </motion.div>

      {/* Post Editor */}
      {showPostEditor && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-8"
        >
          <h3 className="text-xl font-semibold mb-4 text-gray-900">Share Anonymously</h3>
          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="What's on your mind? Your identity is completely anonymous..."
            rows={6}
            className="w-full px-4 py-3 bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-xl mb-4 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            maxLength={500}
          />
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-200">
              {newPostContent.length}/500 characters
            </span>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowPostEditor(false)
                  setNewPostContent('')
                }}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePost}
                disabled={loading || !newPostContent.trim()}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Post</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200"
          >
            <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-2xl font-semibold mb-3 text-gray-900">Be the First to Share</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Start a conversation and connect with others who understand. Your post is completely anonymous.
            </p>
            <button
              onClick={() => setShowPostEditor(true)}
              className="px-8 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all"
            >
              Share Your Thoughts
            </button>
          </motion.div>
        ) : (
          posts.map((post, index) => (
            <motion.div
              key={post._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-all"
            >
              <div className="flex items-start space-x-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-lg">
                    {post.anonymous_id.split('_')[1]}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-semibold">{post.anonymous_id}</span>
                    <span className="text-xs text-gray-300">•</span>
                    <span className="text-xs text-gray-200">
                      {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {post.content}
                  </p>
                </div>
              </div>

              {/* Reactions */}
              <div className="flex items-center space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                {reactions.map((reaction) => {
                  const Icon = reaction.icon
                  const count = post.reactions?.[reaction.label] || 0
                  return (
                    <button
                      key={reaction.label}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${reaction.color}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{reaction.label}</span>
                      {count > 0 && (
                        <span className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded-full">
                          {count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
