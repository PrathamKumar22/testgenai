import { useState, useEffect } from 'react'
import { Globe, Zap, Brain, Shield, Loader2, CheckCircle } from 'lucide-react'

const testTypes = [
  { id: 'functional', icon: Zap,    label: 'Functional Testing',  desc: 'Test buttons, forms, links and navigation',             color: 'violet' },
  { id: 'nlp',        icon: Brain,  label: 'NLP Smart Testing',   desc: 'AI understands page intent and generates semantic tests', color: 'amber'  },
  { id: 'security',   icon: Shield, label: 'Security Testing',    desc: 'Detect input vulnerabilities and broken auth',            color: 'red'    },
]

const colorMap = {
  violet: { border: 'border-violet-500', bg: 'bg-violet-500/10', icon: 'text-violet-400' },
  amber:  { border: 'border-amber-500',  bg: 'bg-amber-500/10',  icon: 'text-amber-400'  },
  red:    { border: 'border-red-500',    bg: 'bg-red-500/10',    icon: 'text-red-400'    },
}

// ── NLP Live Preview ──────────────────────────────────────────────────────────
function NLPreview({ text }) {
  const [preview, setPreview] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!text.trim()) { setPreview([]); return }
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res  = await fetch('http://127.0.0.1:8000/tests/preview-nl', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ text }),
        })
        const data = await res.json()
        setPreview(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }, 600)
    return () => clearTimeout(timer)
  }, [text])

  if (!preview.length && !loading) return null

  return (
    <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <Brain size={14} className="text-amber-400" />
        <p className="text-amber-400 text-xs font-medium">
          NLP Preview — {preview.length} test case{preview.length !== 1 ? 's' : ''} will be generated
        </p>
        {loading && (
          <div className="w-3 h-3 border border-amber-400 border-t-transparent rounded-full animate-spin ml-auto" />
        )}
      </div>
      {preview.map((t, i) => (
        <div key={i} className="flex items-center gap-3 bg-gray-800/60 rounded-lg px-3 py-2">
          <span className={`text-xs px-2 py-0.5 rounded-lg border shrink-0 ${
            t.type === 'nlp'
              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              : 'bg-violet-500/10 text-violet-400 border-violet-500/20'
          }`}>
            {t.type === 'nlp' ? '🧠 NLP' : '⚡ Functional'}
          </span>
          <span className="text-gray-300 text-xs flex-1">{t.name}</span>
          <span className="text-gray-600 text-xs shrink-0 capitalize">
            {t.category?.replace('_', ' ')}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── Self-Healing Demo ─────────────────────────────────────────────────────────
function SelfHealingDemo() {
  const [original, setOriginal] = useState('Sign in button')
  const [elements, setElements] = useState('Login\nSign In\nSubmit\nGet Started\nEnter\nContinue')
  const [result,   setResult]   = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [show,     setShow]     = useState(false)

  const runDemo = async () => {
    setLoading(true)
    setResult(null)
    try {
      const res  = await fetch('http://127.0.0.1:8000/tests/self-heal/demo', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          original:  original,
          elements:  elements.split('\n').map(e => e.trim()).filter(Boolean),
          threshold: 0.45,
        }),
      })
      const data = await res.json()
      setResult(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
      <div className="flex items-start justify-between">
        <h3 className="text-white font-semibold flex items-center gap-2">
          🔧 Self-Healing Test Demo
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2 py-1 rounded-lg">
            AI Feature
          </span>
          <button
            onClick={() => setShow(!show)}
            className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1 bg-gray-800 rounded-lg"
          >
            {show ? 'Hide ↑' : 'Show ↓'}
          </button>
        </div>
      </div>

      {!show && (
        <p className="text-gray-500 text-xs">
          When a UI element changes, the AI automatically finds the new element
          using semantic similarity — no test rewriting needed.
        </p>
      )}

      {show && (
        <>
          <p className="text-gray-400 text-sm">
            Simulate what happens when a button is renamed. The AI finds
            the closest semantic match automatically using sentence embeddings.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-gray-400 text-xs font-medium">
                Original element (what test expects)
              </label>
              <input
                type="text"
                value={original}
                onChange={e => setOriginal(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-500 transition-colors"
                placeholder="e.g. Sign in button"
              />
              <p className="text-gray-600 text-xs">
                Try: "Purchase button", "Delete account", "Search field"
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-gray-400 text-xs font-medium">
                Current page elements (one per line)
              </label>
              <textarea
                value={elements}
                onChange={e => setElements(e.target.value)}
                rows={5}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-500 transition-colors resize-none"
                placeholder="Login&#10;Submit&#10;Get Started"
              />
            </div>
          </div>

          <button
            onClick={runDemo}
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 text-white py-3 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analysing semantic similarity...
              </>
            ) : '🔧 Run Self-Healing'}
          </button>

          {result && (
            <div className={`rounded-xl p-4 border ${
              result.result?.found
                ? 'bg-green-500/5 border-green-500/20'
                : 'bg-red-500/5   border-red-500/20'
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">{result.result?.found ? '✅' : '❌'}</span>
                <p className={`text-sm font-semibold ${
                  result.result?.found ? 'text-green-400' : 'text-red-400'
                }`}>
                  {result.result?.found ? 'Element Healed Successfully!' : 'Could Not Heal'}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-3 bg-gray-800/60 rounded-lg px-3 py-2">
                  <span className="text-gray-500 w-24 shrink-0">Looking for:</span>
                  <span className="text-white font-mono">{result.original}</span>
                </div>
                {result.result?.found && (
                  <div className="flex items-center gap-3 bg-gray-800/60 rounded-lg px-3 py-2">
                    <span className="text-gray-500 w-24 shrink-0">Healed to:</span>
                    <span className="text-green-400 font-mono">{result.result.match}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 bg-gray-800/60 rounded-lg px-3 py-2">
                  <span className="text-gray-500 w-24 shrink-0">Similarity:</span>
                  <div className="flex items-center gap-2 flex-1">
                    <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          result.result?.found ? 'bg-green-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${(result.result?.score || 0) * 100}%` }}
                      />
                    </div>
                    <span className={`font-bold text-xs w-12 text-right ${
                      result.result?.found ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {((result.result?.score || 0) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-gray-800/60 rounded-lg px-3 py-2">
                  <span className="text-gray-500 w-24 shrink-0">Candidates:</span>
                  <span className="text-gray-300">{result.candidates} elements checked</span>
                </div>
                <p className="text-gray-500 px-1 pt-1">{result.explanation}</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function SubmitTest() {
  const [url,          setUrl]          = useState('')
  const [selected,     setSelected]     = useState(['functional'])
  const [depth,        setDepth]        = useState('standard')
  const [naturalInput, setNaturalInput] = useState('')
  const [loading,      setLoading]      = useState(false)
  const [submitted,    setSubmitted]    = useState(false)

  const toggleType = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const handleSubmit = async () => {
    if (!url) return
    setLoading(true)
    try {
      await import('../api/api').then(m => m.submitTest({
        url,
        depth,
        test_types:    selected,
        natural_input: naturalInput,
      }))
      setSubmitted(true)
    } catch (err) {
      console.error(err)
      alert('Submission failed. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
        <div className="w-20 h-20 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center">
          <CheckCircle size={40} className="text-green-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Test Submitted!</h2>
          <p className="text-gray-400 mt-2">TestGenAI is now crawling and analysing</p>
          <p className="text-violet-400 font-medium mt-1">{url}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md text-left space-y-3">
          <p className="text-gray-400 text-sm font-medium">What happens next:</p>
          {[
            '🔍 Playwright crawls all pages',
            '🧠 NLP analyses UI element intent',
            '⚡ AI generates test scenarios',
            '🔧 Self-healing recovers changed elements',
            '🧪 Tests execute automatically',
            '📊 Report generated for you',
          ].map((step, i) => (
            <p key={i} className="text-sm text-gray-300">{step}</p>
          ))}
        </div>
        <button
          onClick={() => { setSubmitted(false); setUrl(''); setNaturalInput('') }}
          className="bg-violet-600 hover:bg-violet-500 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
        >
          Submit Another Test
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Submit a Test</h2>
        <p className="text-gray-400 text-sm mt-1">
          Enter a URL and let TestGenAI automatically generate and run tests.
        </p>
      </div>

      {/* URL Input */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Globe size={18} className="text-violet-400" /> Target Website
        </h3>
        <div className="flex items-center gap-3 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 focus-within:border-violet-500 transition-colors">
          <Globe size={16} className="text-gray-500 shrink-0" />
          <input
            type="url"
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="bg-transparent text-white text-sm placeholder-gray-500 outline-none flex-1"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['https://example.com', 'https://github.com', 'https://wikipedia.org'].map(s => (
            <button
              key={s}
              onClick={() => setUrl(s)}
              className="text-xs text-gray-400 bg-gray-800 hover:bg-gray-700 border border-gray-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* NLP Natural Language Input */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-start justify-between">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <Brain size={18} className="text-amber-400" /> Natural Language Test Input
          </h3>
          <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-1 rounded-lg">
            AI Feature
          </span>
        </div>
        <p className="text-gray-400 text-sm">
          Describe what you want to test in plain English. Our NLP engine converts it into real test cases.
        </p>
        <textarea
          value={naturalInput}
          onChange={e => setNaturalInput(e.target.value)}
          placeholder={`Examples:\nTest if the login form rejects empty passwords\nCheck that search returns relevant results\nVerify navigation links work correctly\nEnsure mobile menu opens and closes`}
          rows={5}
          className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 outline-none focus:border-amber-500 transition-colors resize-none font-mono"
        />
        {naturalInput.trim() && <NLPreview text={naturalInput} />}
      </div>

      {/* Test Types */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold">Test Types</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {testTypes.map(({ id, icon: Icon, label, desc, color }) => {
            const c      = colorMap[color]
            const active = selected.includes(id)
            return (
              <button
                key={id}
                onClick={() => toggleType(id)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  active ? `${c.border} ${c.bg}` : 'border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${active ? c.bg : 'bg-gray-800'}`}>
                  <Icon size={16} className={active ? c.icon : 'text-gray-500'} />
                </div>
                <p className={`text-sm font-medium ${active ? 'text-white' : 'text-gray-400'}`}>{label}</p>
                <p className="text-xs text-gray-500 mt-1">{desc}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Crawl Depth */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold">Crawl Depth</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'shallow',  label: 'Shallow',  desc: 'Homepage only'   },
            { id: 'standard', label: 'Standard', desc: 'Up to 3 levels'  },
            { id: 'deep',     label: 'Deep',     desc: 'Full site crawl' },
          ].map(({ id, label, desc }) => (
            <button
              key={id}
              onClick={() => setDepth(id)}
              className={`p-4 rounded-xl border text-left transition-all ${
                depth === id
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-gray-700 hover:border-gray-600'
              }`}
            >
              <p className={`text-sm font-medium ${depth === id ? 'text-white' : 'text-gray-400'}`}>{label}</p>
              <p className="text-xs text-gray-500 mt-1">{desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Self-Healing Demo */}
      <SelfHealingDemo />

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!url || loading}
        className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold py-4 rounded-xl transition-colors flex items-center justify-center gap-3 text-base"
      >
        {loading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Analysing website...
          </>
        ) : (
          <>
            <Zap size={20} />
            Generate & Run Tests
          </>
        )}
      </button>
    </div>
  )
}