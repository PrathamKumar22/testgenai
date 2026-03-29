import { useState, useEffect } from 'react'
import {
  CheckCircle, XCircle, Clock, ChevronDown, ChevronUp,
  Globe, Filter, Search, AlertTriangle
} from 'lucide-react'
import { getAllTests, getTestCases } from '../api/api'

const statusConfig = {
  passed:    { color: 'text-green-400', bg: 'bg-green-500/10  border-green-500/20',  icon: CheckCircle },
  failed:    { color: 'text-red-400',   bg: 'bg-red-500/10    border-red-500/20',    icon: XCircle     },
  running:   { color: 'text-amber-400', bg: 'bg-amber-500/10  border-amber-500/20',  icon: Clock       },
  pending:   { color: 'text-amber-400', bg: 'bg-amber-500/10  border-amber-500/20',  icon: Clock       },
  completed: { color: 'text-green-400', bg: 'bg-green-500/10  border-green-500/20',  icon: CheckCircle },
}

const severityColor = {
  critical: 'bg-red-500/10    text-red-400    border-red-500/20',
  major:    'bg-orange-500/10 text-orange-400 border-orange-500/20',
  minor:    'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
}

export default function TestResults() {
  const [tests, setTests]       = useState([])
  const [cases, setCases]       = useState({})
  const [expanded, setExpanded] = useState(null)
  const [filter, setFilter]     = useState('all')
  const [search, setSearch]     = useState('')
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    fetchTests()
  }, [])

  const fetchTests = async () => {
    try {
      const res = await getAllTests()
      setTests(res.data)
    } catch (err) {
      console.error('Failed to fetch tests', err)
    } finally {
      setLoading(false)
    }
  }

  const handleExpand = async (id) => {
    if (expanded === id) { setExpanded(null); return }
    setExpanded(id)
    if (!cases[id]) {
      try {
        const res = await getTestCases(id)
        setCases(prev => ({ ...prev, [id]: res.data }))
      } catch (err) {
        console.error('Failed to fetch cases', err)
      }
    }
  }

  const filtered = tests.filter(t => {
    const matchFilter = filter === 'all' || t.status === filter || 
      (filter === 'passed' && t.status === 'completed')
    const matchSearch = t.url.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const getStatus = (status) => {
    return statusConfig[status] || statusConfig['pending']
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Test Results</h2>
        <p className="text-gray-400 text-sm mt-1">
          View and analyse all your test executions.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 flex-1">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search by URL..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-sm text-white placeholder-gray-500 outline-none flex-1"
          />
        </div>
        <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-xl px-3 py-2">
          <Filter size={14} className="text-gray-400" />
          {['all', 'completed', 'failed', 'running'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                filter === f
                  ? 'bg-violet-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="text-center py-20 space-y-3">
          <Globe size={40} className="text-gray-700 mx-auto" />
          <p className="text-gray-400 font-medium">No test results yet</p>
          <p className="text-gray-600 text-sm">Submit a website to get started</p>
        </div>
      )}

      {/* Test Cards */}
      <div className="space-y-3">
        {filtered.map(test => {
          const isOpen  = expanded === test.id
          const s       = getStatus(test.status)
          const Icon    = s.icon
          const testCases = cases[test.id] || []
          const passed  = testCases.filter(c => c.status === 'passed').length
          const failed  = testCases.filter(c => c.status === 'failed').length
          const total   = testCases.length
          const passRate = total > 0 ? Math.round((passed / total) * 100) : 0

          return (
            <div
              key={test.id}
              className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition-all"
            >
              <button
                onClick={() => handleExpand(test.id)}
                className="w-full flex items-center gap-4 p-5 text-left"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${s.bg}`}>
                  <Icon size={18} className={s.color} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-medium text-sm truncate">{test.url}</p>
                    <span className="text-xs bg-gray-800 text-gray-400 border border-gray-700 px-2 py-0.5 rounded-lg capitalize">
                      {test.depth}
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs mt-0.5">
                    {new Date(test.created_at).toLocaleString()} · Status: {test.status}
                  </p>
                </div>

                {isOpen && total > 0 && (
                  <div className="hidden sm:block w-32">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400">Pass rate</span>
                      <span className={s.color}>{passRate}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${failed > 0 ? 'bg-red-500' : 'bg-green-500'}`}
                        style={{ width: `${passRate}%` }}
                      />
                    </div>
                  </div>
                )}

                {isOpen && total > 0 && (
                  <div className="hidden sm:flex items-center gap-3 text-sm">
                    <span className="text-green-400 font-medium">{passed} ✓</span>
                    <span className="text-red-400 font-medium">{failed} ✗</span>
                  </div>
                )}

                <div className="text-gray-500">
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </button>

              {/* Expanded Cases */}
              {isOpen && (
                <div className="border-t border-gray-800 p-5 space-y-2">
                  {testCases.length === 0 ? (
                    <div className="flex items-center justify-center py-6">
                      <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mr-3" />
                      <span className="text-gray-400 text-sm">Loading test cases...</span>
                    </div>
                  ) : (
                    <>
                      <p className="text-gray-400 text-xs font-medium mb-3">
                        {testCases.length} test cases
                      </p>
                      {testCases.map((c, i) => {
                        const cs   = getStatus(c.status)
                        const CIcon = cs.icon
                        return (
                          <div
                            key={i}
                            className="flex items-center gap-3 bg-gray-800/50 rounded-xl px-4 py-3"
                          >
                            <CIcon size={15} className={cs.color} />
                            <span className="text-gray-300 text-sm flex-1">{c.name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-lg border hidden sm:inline ${
                              c.type === 'nlp'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                : 'bg-violet-500/10 text-violet-400 border-violet-500/20'
                            }`}>
                              {c.type === 'nlp' ? '🧠 NLP' : '⚡ Functional'}
                            </span>
                            {c.severity && (
                              <span className={`text-xs px-2 py-0.5 rounded-lg border hidden sm:inline ${severityColor[c.severity]}`}>
                                <AlertTriangle size={10} className="inline mr-1" />
                                {c.severity}
                              </span>
                            )}
                            <span className="text-gray-500 text-xs">{c.duration}</span>
                          </div>
                        )
                      })}
                    </>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}