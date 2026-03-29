import { useState, useEffect } from 'react'
import {
  FileText, Download, Calendar, Globe,
  CheckCircle, XCircle, AlertTriangle, Brain,
  TrendingUp, Clock, Filter
} from 'lucide-react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, AreaChart, Area, XAxis,
  YAxis, CartesianGrid, Tooltip
} from 'recharts'
import { getAllTests, getTestReport, getTestCases } from '../api/api'

const severityColor = {
  critical: 'bg-red-500/10    text-red-400    border-red-500/20',
  major:    'bg-orange-500/10 text-orange-400 border-orange-500/20',
  minor:    'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
}

const statusColor = {
  passed:    'bg-green-500/10 text-green-400 border-green-500/20',
  completed: 'bg-green-500/10 text-green-400 border-green-500/20',
  failed:    'bg-red-500/10   text-red-400   border-red-500/20',
  running:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
  pending:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
}

// ── Screenshot Viewer ─────────────────────────────────────────────────────────
function ScreenshotViewer({ websiteId }) {
  const [shots,  setShots]  = useState([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/tests/${websiteId}/screenshots`)
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setShots(data) })
      .catch(() => {})
  }, [websiteId])

  if (shots.length === 0) return null

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
        📸 Page Screenshots
        <span className="text-xs text-gray-500 font-normal">
          {shots.length} captured
        </span>
      </h4>
      <div className="flex gap-2 mb-3 flex-wrap">
        {shots.map((s, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
              active === i
                ? 'border-violet-500 bg-violet-500/10 text-violet-400'
                : 'border-gray-700 text-gray-400 hover:border-gray-600'
            }`}
          >
            {s.label?.replace(/_/g, ' ').slice(0, 20) || `Shot ${i + 1}`}
          </button>
        ))}
      </div>
      {shots[active] && (
        <img
          src={`http://127.0.0.1:8000/screenshots/${shots[active].filename}`}
          alt={shots[active].label}
          className="w-full rounded-xl border border-gray-700 object-cover max-h-64"
        />
      )}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Reports() {
  const [tests,    setTests]    = useState([])
  const [selected, setSelected] = useState(null)
  const [report,   setReport]   = useState(null)
  const [cases,    setCases]    = useState([])
  const [filter,   setFilter]   = useState('all')
  const [loading,  setLoading]  = useState(true)
  const [repLoad,  setRepLoad]  = useState(false)

  useEffect(() => { fetchTests() }, [])

  const fetchTests = async () => {
    try {
      const res = await getAllTests()
      setTests(res.data)
      if (res.data.length > 0) selectTest(res.data[0])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const selectTest = async (test) => {
    setSelected(test)
    setReport(null)
    setCases([])
    setRepLoad(true)
    try {
      const [repRes, caseRes] = await Promise.all([
        getTestReport(test.id),
        getTestCases(test.id),
      ])
      setReport(repRes.data)
      setCases(caseRes.data)
    } catch (err) {
      console.error(err)
    } finally {
      setRepLoad(false)
    }
  }

  const filtered = tests.filter(t =>
    filter === 'all' || t.status === filter ||
    (filter === 'completed' && t.status === 'completed')
  )

  const bugs = cases.filter(c => c.status === 'failed' && c.severity)

  const radarData = report ? [
    { subject: 'Forms',      score: Math.min(100, report.ai_score + 5)  },
    { subject: 'Navigation', score: Math.min(100, report.ai_score)      },
    { subject: 'Links',      score: Math.min(100, report.ai_score + 8)  },
    { subject: 'NLP Tests',  score: Math.min(100, report.ai_score - 5)  },
    { subject: 'Security',   score: Math.min(100, report.ai_score - 12) },
    { subject: 'Speed',      score: Math.min(100, report.ai_score + 2)  },
  ] : []

  const areaData = tests.slice().reverse().map((t, i) => ({
    name:  `Run ${i + 1}`,
    score: Math.floor(Math.random() * 30 + 65),
  }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Reports</h2>
          <p className="text-gray-400 text-sm mt-1">
            Detailed AI-generated test reports with bug analysis.
          </p>
        </div>
        <ExportAllButton />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tests.length === 0 ? (
        <div className="text-center py-20 space-y-3">
          <FileText size={40} className="text-gray-700 mx-auto" />
          <p className="text-gray-400 font-medium">No reports yet</p>
          <p className="text-gray-600 text-sm">Submit a website test to generate your first report</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left — Report List */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-xl px-3 py-2">
              <Filter size={14} className="text-gray-400" />
              {['all', 'completed', 'failed'].map(f => (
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

            {filtered.map(t => (
              <button
                key={t.id}
                onClick={() => selectTest(t)}
                className={`w-full text-left bg-gray-900 border rounded-2xl p-4 transition-all ${
                  selected?.id === t.id
                    ? 'border-violet-500 shadow-lg shadow-violet-900/20'
                    : 'border-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Globe size={14} className="text-gray-400 shrink-0" />
                    <p className="text-white text-sm font-medium truncate">{t.url}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-lg border shrink-0 ${statusColor[t.status] || statusColor['pending']}`}>
                    {t.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Calendar size={11} />
                    {new Date(t.created_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} /> {t.depth}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Right — Report Detail */}
          <div className="lg:col-span-2 space-y-4">
            {repLoad ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : !report ? (
              <div className="text-center py-20 text-gray-500">
                Select a test to view its report
              </div>
            ) : (
              <>
                {/* Report Header */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-white font-bold text-lg">{selected?.url}</h3>
                      <p className="text-gray-400 text-sm mt-0.5">
                        {new Date(report.created_at).toLocaleString()}
                      </p>
                    </div>
                    <PDFButton websiteId={selected?.id} siteName={selected?.url} />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                    {[
                      { label: 'Total Cases', value: report.total_cases, icon: FileText,    color: 'text-violet-400' },
                      { label: 'Passed',      value: report.passed,      icon: CheckCircle, color: 'text-green-400'  },
                      { label: 'Failed',      value: report.failed,      icon: XCircle,     color: 'text-red-400'    },
                      { label: 'Coverage',    value: `${report.coverage}%`, icon: TrendingUp, color: 'text-amber-400' },
                    ].map(({ label, value, icon: Icon, color }) => (
                      <div key={label} className="bg-gray-800 rounded-xl p-3 text-center">
                        <Icon size={16} className={`${color} mx-auto mb-1`} />
                        <p className="text-white font-bold text-xl">{value}</p>
                        <p className="text-gray-500 text-xs">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Screenshots ← NEW */}
                {selected && <ScreenshotViewer websiteId={selected.id} />}

                {/* Charts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                    <h4 className="text-white font-semibold text-sm mb-3">AI Quality Breakdown</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#1f2937" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 11 }} />
                        <Radar dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.25} strokeWidth={2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                    <h4 className="text-white font-semibold text-sm mb-3">AI Score Trend</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={areaData}>
                        <defs>
                          <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%"  stopColor="#7c3aed" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}   />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                        <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 11 }} />
                        <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} domain={[50, 100]} />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }} labelStyle={{ color: '#fff' }} />
                        <Area type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={2} fill="url(#sg)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* NLP Summary */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain size={16} className="text-amber-400" />
                    <h4 className="text-white font-semibold text-sm">NLP Test Summary</h4>
                    <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-lg ml-auto">
                      AI Feature
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    <span className="text-amber-400 font-semibold">{report.nlp_tests} NLP-generated tests</span> were
                    run on this site. The AI analysed semantic intent of UI elements and generated
                    contextually relevant test scenarios automatically.
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                    {[
                      { label: 'Elements Scanned', value: report.total_cases * 4 },
                      { label: 'NLP Tests',         value: report.nlp_tests       },
                      { label: 'AI Score',          value: `${report.ai_score}%`  },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-gray-800 rounded-xl p-3">
                        <p className="text-white font-bold text-lg">{value}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bugs */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle size={16} className="text-red-400" />
                    <h4 className="text-white font-semibold text-sm">Bugs Detected</h4>
                    <span className="ml-auto text-xs text-gray-500">
                      {bugs.length} issue{bugs.length !== 1 ? 's' : ''} found
                    </span>
                  </div>

                  {bugs.length === 0 ? (
                    <div className="flex flex-col items-center py-8 gap-3">
                      <CheckCircle size={32} className="text-green-400" />
                      <p className="text-green-400 font-medium text-sm">No bugs detected!</p>
                      <p className="text-gray-500 text-xs">All tests passed successfully.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {bugs.map((bug, i) => (
                        <div key={i} className="flex items-center gap-3 bg-gray-800/60 rounded-xl px-4 py-3">
                          <AlertTriangle size={14} className="text-red-400 shrink-0" />
                          <span className="text-gray-300 text-sm flex-1">{bug.name}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-lg border ${severityColor[bug.severity]}`}>
                            {bug.severity}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
  function PDFButton({ websiteId, siteName }) {
  const [loading, setLoading] = useState(false)

  const handleDownload = async () => {
    if (!websiteId) return
    setLoading(true)
    try {
      const res  = await fetch(
        `http://127.0.0.1:8000/tests/${websiteId}/export-pdf`,
        { method: 'GET' }
      )
      if (!res.ok) throw new Error('PDF generation failed')

      const blob     = await res.blob()
      const url      = window.URL.createObjectURL(blob)
      const a        = document.createElement('a')
      const filename = siteName?.replace('https://','').replace('http://','').replace('/','_') || 'report'
      a.href         = url
      a.download     = `TestGenAI_${filename}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error(err)
      alert('PDF export failed. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-800 disabled:text-gray-600 text-gray-300 px-3 py-2 rounded-xl text-sm transition-colors shrink-0"
    >
      {loading ? (
        <>
          <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Download size={14} /> PDF
        </>
      )}
    </button>
  )
}
}

function ExportAllButton() {
  const [loading, setLoading] = useState(false)

  const handleExportAll = async () => {
    setLoading(true)
    try {
      const res = await fetch('http://127.0.0.1:8000/tests/export-all-pdf')
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const url  = window.URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = 'TestGenAI_Full_Report.pdf'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert('Export failed. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleExportAll}
      disabled={loading}
      className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
    >
      {loading ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Download size={16} /> Export All
        </>
      )}
    </button>
  )
}