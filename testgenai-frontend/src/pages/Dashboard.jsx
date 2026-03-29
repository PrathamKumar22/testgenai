import { useEffect, useState } from 'react'
import { LayoutDashboard, CheckCircle, XCircle, Clock, Globe, AlertTriangle } from 'lucide-react'
import StatCard from '../components/StatCard'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell
} from 'recharts'
import { getStats, getAllTests } from '../api/api'

const PIE_COLORS = ['#7c3aed', '#ef4444', '#f59e0b']

const statusBadge = {
  completed: 'bg-green-500/10 text-green-400 border border-green-500/20',
  failed:    'bg-red-500/10   text-red-400   border border-red-500/20',
  running:   'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  pending:   'bg-amber-500/10 text-amber-400 border border-amber-500/20',
}

export default function Dashboard() {
  const [stats,   setStats]   = useState(null)
  const [tests,   setTests]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    try {
      const [statsRes, testsRes] = await Promise.all([
        getStats(),
        getAllTests(),
      ])
      setStats(statsRes.data)
      setTests(testsRes.data.slice(0, 5))
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!stats) return (
    <div className="text-center py-20 text-gray-500">
      Failed to load dashboard data. Is the backend running?
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Dashboard</h2>
        <p className="text-gray-400 text-sm mt-1">
          Welcome back, Pratham. Here's your live testing overview.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Tests Run"
          value={stats.total_cases}
          change={12}
          icon={LayoutDashboard}
          color="violet"
        />
        <StatCard
          title="Tests Passed"
          value={stats.passed_cases}
          change={8}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Tests Failed"
          value={stats.failed_cases}
          change={-3}
          icon={XCircle}
          color="red"
        />
        <StatCard
          title="Sites Tested"
          value={stats.total_sites}
          change={5}
          icon={Clock}
          color="amber"
        />
      </div>

      {/* Bug Severity Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Critical Bugs', value: stats.critical, color: 'text-red-400',    bg: 'bg-red-500/10    border-red-500/20'    },
          { label: 'Major Bugs',    value: stats.major,    color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
          { label: 'Minor Bugs',    value: stats.minor,    color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`border rounded-2xl p-5 flex items-center gap-4 ${bg}`}>
            <AlertTriangle size={22} className={color} />
            <div>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-gray-400 text-sm">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">
            Test Results Per Site
            <span className="text-gray-500 text-xs font-normal ml-2">last 7 runs</span>
          </h3>
          {stats.bar_data.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-600 text-sm">
              No data yet — submit a test first
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.bar_data} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 11 }} />
                <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="passed" fill="#7c3aed" radius={[4,4,0,0]} name="Passed" />
                <Bar dataKey="failed" fill="#ef4444" radius={[4,4,0,0]} name="Failed" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">Test Distribution</h3>
          {stats.total_cases === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-600 text-sm">
              No data yet
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={stats.pie_data}
                    cx="50%" cy="50%"
                    innerRadius={45} outerRadius={70}
                    dataKey="value"
                  >
                    {stats.pie_data.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {stats.pie_data.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                      <span className="text-gray-400">{item.name}</span>
                    </div>
                    <span className="text-white font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Coverage Trend */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-4">
          Coverage Trend
          <span className="text-gray-500 text-xs font-normal ml-2">across all runs</span>
        </h3>
        {stats.line_data.length < 2 ? (
          <div className="flex items-center justify-center h-32 text-gray-600 text-sm">
            Submit more tests to see the trend
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={stats.line_data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 12 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                labelStyle={{ color: '#fff' }}
              />
              <Line
                type="monotone"
                dataKey="coverage"
                stroke="#7c3aed"
                strokeWidth={2.5}
                dot={{ fill: '#7c3aed', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Recent Tests Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Recent Test Runs</h3>
          <span className="text-gray-500 text-xs">{tests.length} most recent</span>
        </div>

        {tests.length === 0 ? (
          <div className="text-center py-10 text-gray-600 text-sm">
            No tests yet — go to Submit Test to get started
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="text-left pb-3 font-medium">Website</th>
                  <th className="text-left pb-3 font-medium">Status</th>
                  <th className="text-left pb-3 font-medium">Depth</th>
                  <th className="text-left pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {tests.map((test, i) => (
                  <tr key={i} className="hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 text-white flex items-center gap-2">
                      <Globe size={14} className="text-gray-500 shrink-0" />
                      <span className="truncate max-w-[200px]">{test.url}</span>
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${statusBadge[test.status] || statusBadge['pending']}`}>
                        {test.status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-400 capitalize">{test.depth}</td>
                    <td className="py-3 text-gray-500 text-xs">
                      {new Date(test.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}