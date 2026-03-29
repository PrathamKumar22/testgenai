import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Globe, FlaskConical,
  FileText, LogOut
} from 'lucide-react'

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/submit',    icon: Globe,           label: 'Submit Test' },
  { to: '/results',   icon: FlaskConical,    label: 'Test Results' },
  { to: '/reports',   icon: FileText,        label: 'Reports' },
]

export default function Sidebar() {
  const navigate = useNavigate()

  const handleLogout = () => {
    navigate('/login')
  }

  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <FlaskConical size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">TestGenAI</h1>
            <p className="text-gray-500 text-xs">Smart Web Testing</p>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-8 h-8 bg-violet-700 rounded-full flex items-center justify-center text-sm font-bold text-white">
            P
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">Pratham P Kumar</p>
            <p className="text-gray-500 text-xs truncate">NNM24MC104</p>
          </div>
          {/* Logout button */}
          <button
            onClick={handleLogout}
            title="Logout"
            className="text-gray-500 hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}