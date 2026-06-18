import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  FileText,
  BarChart2,
  TrendingUp,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/kols', label: 'KOLs', icon: Users },
  { to: '/content', label: 'Content', icon: FileText },
  { to: '/performance', label: 'Performance', icon: BarChart2 },
  { to: '/analytics', label: 'Analytics', icon: TrendingUp },
]

export default function Sidebar() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>KOL <span>Platform</span></h2>
        {user && (
          <div style={{ marginTop: 6, fontSize: 12, color: '#64748b' }}>
            {user.username}
          </div>
        )}
      </div>
      <nav className="sidebar-nav">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button onClick={handleLogout}>
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  )
}
