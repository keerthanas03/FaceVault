// Sidebar component renders the global navigation for authenticated sections.
import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard,
  Video,
  Users,
  AlertTriangle,
  UserSquare2,
  NotebookPen,
  History,
  BellRing,
  Briefcase,
  ShieldCheck,
  Building2,
  PieChart,
  Settings,
  ClipboardList,
  LogOut,
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Monitor Arrival', icon: Video, path: '/monitor-arrival' },
  { label: 'Priority Customers', icon: Users, path: '/priority-customers' },
  { label: 'Pending Issues', icon: AlertTriangle, path: '/pending-issues' },
  { label: 'Pending Requests', icon: ClipboardList, path: '/pending-requests' },
  { label: 'Customers', icon: UserSquare2, path: '/customers' },
  { label: 'Customer Details', icon: NotebookPen, path: '/customer-details' },
  { label: 'Issues Management', icon: ShieldCheck, path: '/issues-management' },
  { label: 'Visit History', icon: History, path: '/visit-history' },
  { label: 'Notifications', icon: BellRing, path: '/notifications' },
  { label: 'Manager Dashboard', icon: Briefcase, path: '/manager-dashboard' },
  { label: 'Employee Management', icon: Users, path: '/employee-management' },
  { label: 'Branch Settings', icon: Building2, path: '/branch-settings' },
  { label: 'Customer Analytics', icon: PieChart, path: '/customer-analytics' },
  { label: 'Profile Settings', icon: Settings, path: '/profile-settings' },
]

const Sidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    logout()
    navigate('/login')
  }

  return (
    <motion.aside
      initial={{ x: -24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="w-72 min-h-screen py-8 px-6 flex flex-col justify-between bg-[#FDF2E9] border-r border-[#F2D7C9]"
    >
      <div>
        <div className="flex items-center gap-3 mb-8">
          <div className="h-12 w-12 rounded-xl bg-[#FF8C00]/15 border border-[#F2D7C9] flex items-center justify-center text-[#FF8C00] font-semibold">
            FV
          </div>
          <div>
            <p className="text-sm uppercase tracking-widest text-[#5E5E5E] font-bold">FACEVAULT</p>
            <p className="text-lg font-bold text-[#1A1A1A]">Welcome, {user?.fullName || 'User'}</p>
          </div>
        </div>

        <nav className="space-y-2">
          {navItems.map(({ label, icon: Icon, path }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${isActive
                  ? 'bg-[#FF8C00] text-white font-semibold shadow-sm'
                  : 'text-[#5E5E5E] hover:text-[#1A1A1A] hover:bg-white'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span className="text-sm font-medium">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <button
        onClick={handleSignOut}
        className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-[#EF4444] hover:bg-red-50 border border-[#F2D7C9] hover:border-red-200"
      >
        <LogOut className="h-5 w-5" />
        <span className="text-sm font-medium">Sign Out</span>
      </button>
    </motion.aside>
  )
}

export default Sidebar
