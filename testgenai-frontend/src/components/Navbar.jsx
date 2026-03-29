import { useState, useEffect, useRef } from 'react'
import { Bell, Search, X, CheckCircle, XCircle, Clock } from 'lucide-react'
import { getAllTests } from '../api/api'
import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const [showBell,    setShowBell]    = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [tests,       setTests]       = useState([])
  const [search,      setSearch]      = useState('')
  const [results,     setResults]     = useState([])
  const bellRef    = useRef(null)
  const profileRef = useRef(null)
  const navigate   = useNavigate()

  useEffect(() => {
    getAllTests().then(r => setTests(r.data)).catch(() => {})
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current    && !bellRef.current.contains(e.target))    setShowBell(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Live search
  useEffect(() => {
    if (!search.trim()) { setResults([]); return }
    const filtered = tests.filter(t =>
      t.url.toLowerCase().includes(search.toLowerCase())
    ).slice(0, 5)
    setResults(filtered)
  }, [search, tests])

  const recentTests  = tests.slice(0, 5)
  const failedCount  = tests.filter(t => t.status === 'failed').length
  const notifications = [
    ...tests.filter(t => t.status === 'completed').slice(0,2).map(t => ({
      type: 'success',
      msg:  `Test completed: ${t.url.replace('https://','').slice(0,25)}`,
      time: new Date(t.created_at).toLocaleTimeString(),
    })),
    ...tests.filter(t => t.status === 'failed').slice(0,1).map(t => ({
      type: 'error',
      msg:  `Test failed: ${t.url.replace('https://','').slice(0,25)}`,
      time: new Date(t.created_at).toLocaleTimeString(),
    })),
    { type: 'info', msg: 'ML Bug Classifier is active', time: 'System' },
  ].slice(0, 5)

  const statusIcon = {
    completed: <CheckCircle size={12} className="text-green-400" />,
    failed:    <XCircle     size={12} className="text-red-400"   />,
    running:   <Clock       size={12} className="text-amber-400" />,
    pending:   <Clock       size={12} className="text-amber-400" />,
  }

  return (
    <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6 relative z-50">

      {/* Search */}
      <div className="relative w-80">
        <div className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-2 border border-gray-700 focus-within:border-violet-500 transition-colors">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search tests, reports..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-sm text-white placeholder-gray-500 outline-none flex-1"
          />
          {search && (
            <button onClick={() => setSearch('')}>
              <X size={14} className="text-gray-500 hover:text-white" />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {results.length > 0 && (
          <div className="absolute top-12 left-0 w-full bg-gray-900 border border-gray-700 rounded-xl shadow-xl overflow-hidden">
            {results.map((t, i) => (
              <button
                key={i}
                onClick={() => { navigate('/results'); setSearch('') }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-800 transition-colors text-left"
              >
                {statusIcon[t.status] || statusIcon['pending']}
                <span className="text-white text-xs truncate">{t.url}</span>
                <span className="text-gray-500 text-xs ml-auto shrink-0 capitalize">{t.status}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">

        {/* Bell */}
        <div ref={bellRef} className="relative">
          <button
            onClick={() => { setShowBell(!showBell); setShowProfile(false) }}
            className="relative p-1"
          >
            <Bell size={20} className="text-gray-400 hover:text-white transition-colors" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-violet-600 rounded-full text-xs flex items-center justify-center text-white font-bold">
                {notifications.length}
              </span>
            )}
          </button>

          {showBell && (
            <div className="absolute right-0 top-10 w-80 bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
                <p className="text-white text-sm font-semibold">Notifications</p>
                <span className="text-xs text-gray-500">{notifications.length} new</span>
              </div>
              {notifications.map((n, i) => (
                <div key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-gray-800 transition-colors border-b border-gray-800/50">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    n.type === 'success' ? 'bg-green-400' :
                    n.type === 'error'   ? 'bg-red-400'   : 'bg-violet-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-300 text-xs">{n.msg}</p>
                    <p className="text-gray-600 text-xs mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
              <button
                onClick={() => { navigate('/results'); setShowBell(false) }}
                className="w-full text-center py-3 text-violet-400 text-xs hover:text-violet-300 transition-colors"
              >
                View all test results →
              </button>
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => { setShowProfile(!showProfile); setShowBell(false) }}
            className="w-8 h-8 bg-violet-700 rounded-full flex items-center justify-center text-sm font-bold text-white hover:bg-violet-600 transition-colors"
          >
            P
          </button>

          {showProfile && (
            <div className="absolute right-0 top-11 w-72 bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden">
              {/* User info */}
              <div className="px-4 py-4 border-b border-gray-800 flex items-center gap-3">
                <div className="w-10 h-10 bg-violet-700 rounded-full flex items-center justify-center text-white font-bold">
                  P
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Pratham P Kumar</p>
                  <p className="text-gray-500 text-xs">NNM24MC104 · NMAMIT</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 divide-x divide-gray-800 border-b border-gray-800">
                {[
                  { label: 'Tests',     value: tests.length },
                  { label: 'Completed', value: tests.filter(t => t.status === 'completed').length },
                  { label: 'Failed',    value: failedCount },
                ].map(({ label, value }) => (
                  <div key={label} className="py-3 text-center">
                    <p className="text-white font-bold text-lg">{value}</p>
                    <p className="text-gray-500 text-xs">{label}</p>
                  </div>
                ))}
              </div>

              {/* Recent activity */}
              <div className="px-4 py-3 border-b border-gray-800">
                <p className="text-gray-400 text-xs font-medium mb-2">Recent Tests</p>
                {recentTests.slice(0,3).map((t, i) => (
                  <div key={i} className="flex items-center gap-2 py-1.5">
                    {statusIcon[t.status] || statusIcon['pending']}
                    <span className="text-gray-300 text-xs truncate flex-1">
                      {t.url.replace('https://','').replace('http://','')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Project info */}
              <div className="px-4 py-3 border-b border-gray-800">
                <p className="text-gray-600 text-xs">MCA Major Project · 2024-2026</p>
                <p className="text-gray-600 text-xs">TestGenAI v1.0.0</p>
              </div>

              {/* Logout */}
              <button
                onClick={() => { localStorage.removeItem('token'); window.location.href = '/login' }}
                className="w-full px-4 py-3 text-left text-red-400 hover:bg-red-500/10 text-sm transition-colors flex items-center gap-2"
              >
                <span>→</span> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}