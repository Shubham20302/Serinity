'use client'

import { useState, useEffect } from 'react'
import ChatInterface from '@/components/ChatInterface'
import DashboardHome from '@/components/DashboardHome'
import JournalPage from '@/components/JournalPage'
import CommunityPage from '@/components/CommunityPage'
import MeditationPage from '@/components/MeditationPage'
import BurnoutChecker from '@/components/BurnoutChecker'
import LoginModal from '@/components/LoginModal'
import { Heart, MessageCircle, BookOpen, Users, Sparkles, Activity, Menu, X, Settings, LogOut, Bell, User } from 'lucide-react'

type Page = 'home' | 'chat' | 'journal' | 'community' | 'meditation' | 'burnout'

interface UserData {
  id: string
  username: string
  email?: string
}

export default function Home() {
  const [currentPage, setCurrentPage] = useState<Page>('home')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [user, setUser] = useState<UserData | null>(null)

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('serenity_user')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (e) {
        localStorage.removeItem('serenity_user')
      }
    }
  }, [])

  const handleLogin = (username: string, userId: string, email?: string) => {
    const userData: UserData = { id: userId, username, email }
    setUser(userData)
    localStorage.setItem('serenity_user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('serenity_user')
    setCurrentPage('home')
  }

  const navigation = [
    { name: 'Dashboard', page: 'home' as Page, icon: Activity },
    { name: 'AI Chat', page: 'chat' as Page, icon: MessageCircle },
    { name: 'Journal', page: 'journal' as Page, icon: BookOpen },
    { name: 'Community', page: 'community' as Page, icon: Users },
    { name: 'Meditation', page: 'meditation' as Page, icon: Sparkles },
    { name: 'Burnout Check', page: 'burnout' as Page, icon: Heart },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 z-40 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            {sidebarOpen ? (
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg">
                  <Heart className="w-6 h-6 text-white" fill="white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Serenity</h1>
                  <p className="text-xs text-gray-500">AI Wellness</p>
                </div>
              </div>
            ) : (
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg mx-auto">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <p className={`text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 ${!sidebarOpen && 'hidden'}`}>Menu</p>
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.page}
                  onClick={() => setCurrentPage(item.page)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all group ${
                    currentPage === item.page
                      ? 'bg-primary-600 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  title={!sidebarOpen ? item.name : undefined}
                >
                  <Icon className={`w-5 h-5 ${sidebarOpen ? '' : 'mx-auto'}`} />
                  {sidebarOpen && <span className="font-medium">{item.name}</span>}
                </button>
              )
            })}
          </nav>

          {/* Bottom Section */}
          <div className="p-4 border-t border-gray-200 space-y-2">
            <button className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 transition-all ${!sidebarOpen && 'justify-center'}`}>
              <Settings className="w-5 h-5" />
              {sidebarOpen && <span className="font-medium">Settings</span>}
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 transition-all ${!sidebarOpen && 'justify-center'}`}
            >
              <Menu className="w-5 h-5" />
              {sidebarOpen && <span className="font-medium">Collapse</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="px-8 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {navigation.find(n => n.page === currentPage)?.name || 'Dashboard'}
              </h2>
              <p className="text-sm text-gray-500">Welcome back! Track your wellness journey</p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full"></span>
              </button>
              
              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-3 px-4 py-2 rounded-xl bg-gray-100">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">
                        {user.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-gray-900">{user.username}</p>
                      <p className="text-xs text-gray-500">{user.email || 'Wellness User'}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg hover:bg-red-50 text-gray-600 hover:text-red-600 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center space-x-2 px-6 py-2.5 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all shadow-sm"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8 bg-gray-50 min-h-[calc(100vh-73px)]">
          {currentPage === 'home' && <DashboardHome onNavigate={setCurrentPage} />}
          {currentPage === 'chat' && <ChatInterface />}
          {currentPage === 'journal' && <JournalPage />}
          {currentPage === 'community' && <CommunityPage />}
          {currentPage === 'meditation' && <MeditationPage />}
          {currentPage === 'burnout' && <BurnoutChecker />}
        </main>
      </div>

      {/* Login Modal */}
      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={handleLogin}
      />
    </div>
  )
}
