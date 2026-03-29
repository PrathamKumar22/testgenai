import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FlaskConical, Eye, EyeOff, Brain, Zap, Shield } from 'lucide-react'
import { loginUser } from '../api/api'

const features = [
  { icon: Brain,  label: 'NLP-Powered Testing',    desc: 'AI understands your UI semantically' },
  { icon: Zap,    label: 'Auto Test Generation',    desc: 'No manual scripting required'        },
  { icon: Shield, label: 'Bug Severity Classifier', desc: 'ML ranks bugs automatically'         },
]

export default function Login() {
  const [email, setEmail]               = useState('')
  const [password, setPassword]         = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please fill in both fields.')
      return
    }

    setLoading(true)
    try {
      const res = await loginUser({ email, password })
      localStorage.setItem('token', res.data.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-900 border-r border-gray-800 flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center">
            <FlaskConical size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl leading-none">TestGenAI</h1>
            <p className="text-gray-500 text-xs">Automated Web Testing</p>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-4xl font-bold text-white leading-tight">
              Intelligent Testing<br />
              <span className="text-violet-400">Powered by AI</span>
            </h2>
            <p className="text-gray-400 mt-4 text-base leading-relaxed">
              Submit any website and let TestGenAI crawl, analyse, and
              generate comprehensive test cases automatically.
            </p>
          </div>
          <div className="space-y-4">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="w-10 h-10 bg-violet-500/10 border border-violet-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-violet-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{label}</p>
                  <p className="text-gray-500 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-gray-600 text-xs">
          Pratham P Kumar · NNM24MC104 · MCA 2024–2026 · NMAMIT
        </p>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-8">

          <div className="flex items-center gap-3 lg:hidden">
            <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center">
              <FlaskConical size={18} className="text-white" />
            </div>
            <h1 className="text-white font-bold text-lg">TestGenAI</h1>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-gray-400 text-sm mt-1">Sign in to your TestGenAI account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-gray-400 text-sm font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="pratham@nmamit.in"
                className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-gray-400 text-sm font-medium">Password</label>
                <button type="button" className="text-violet-400 text-xs hover:text-violet-300">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 outline-none focus:border-violet-500 transition-colors pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Signing in...
                </>
              ) : 'Sign in'}
            </button>
          </form>

          {/* Register shortcut + demo fill */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
            <p className="text-gray-400 text-xs font-medium">New here? Register first:</p>
            <RegisterInline />
            <button
              onClick={() => { setEmail('pratham@nmamit.in'); setPassword('demo1234') }}
              className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs py-2 rounded-lg transition-colors"
            >
              Fill demo credentials
            </button>
          </div>

          <p className="text-gray-700 text-xs text-center">
            TestGenAI · MCA Major Project · NMAMIT · 2024–2026
          </p>
        </div>
      </div>
    </div>
  )
}

// Mini inline register form
function RegisterInline() {
  const [show, setShow]   = useState(false)
  const [form, setForm]   = useState({ username: '', email: '', password: '' })
  const [done, setDone]   = useState(false)
  const [err,  setErr]    = useState('')
  const { registerUser: reg } = { registerUser: (d) => import('../api/api').then(m => m.registerUser(d)) }

  const handle = async (e) => {
    e.preventDefault()
    setErr('')
    try {
      await reg(form)
      setDone(true)
    } catch (e) {
      setErr(e.response?.data?.detail || 'Registration failed')
    }
  }

  if (done) return <p className="text-green-400 text-xs text-center">✓ Registered! Now sign in above.</p>
  if (!show) return (
    <button onClick={() => setShow(true)} className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs py-2 rounded-lg transition-colors">
      Create an account
    </button>
  )

  return (
    <form onSubmit={handle} className="space-y-2">
      {err && <p className="text-red-400 text-xs">{err}</p>}
      {['username','email','password'].map(f => (
        <input
          key={f}
          type={f === 'password' ? 'password' : 'text'}
          placeholder={f}
          value={form[f]}
          onChange={e => setForm(p => ({ ...p, [f]: e.target.value }))}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-xs placeholder-gray-500 outline-none focus:border-violet-500"
        />
      ))}
      <button type="submit" className="w-full bg-violet-700 hover:bg-violet-600 text-white text-xs py-2 rounded-lg transition-colors">
        Register
      </button>
    </form>
  )
}