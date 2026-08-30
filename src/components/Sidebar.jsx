// Sidebar component matches the reference image with a premium warm aesthetic.
import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard,
  Video,
  Users,
  AlertTriangle,
  History,
  BellRing,
  Building2,
  Settings,
  ClipboardList,
  LogOut,
  UserCog,
  ShieldCheck
} from 'lucide-react'

// Organized navigation structure
const navSections = [
  {
    title: 'Operations',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { label: 'Monitor Arrival', icon: Video, path: '/monitor-arrival' },
      { label: 'Pending Requests', icon: ClipboardList, path: '/pending-requests' },
      { label: 'Pending Issues', icon: AlertTriangle, path: '/pending-issues' },
      { label: 'Notifications', icon: BellRing, path: '/notifications' },
    ]
  },
  {
    title: 'Customers',
    items: [
      { label: 'Customers', icon: Users, path: '/customers' },
      { label: 'Visit History', icon: History, path: '/visit-history' },
    ]
  },
  {
    title: 'Staff',
    items: [
      { label: 'Employee Management', icon: UserCog, path: '/employee-management' },
    ]
  },
  {
    title: 'Settings',
    items: [
      { label: 'Branch Settings', icon: Building2, path: '/branch-settings' },
      { label: 'Profile Settings', icon: Settings, path: '/profile-settings' },
    ]
  }
]

const Sidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    logout()
    navigate('/login')
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0 }
  }

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-72 min-h-screen py-8 px-6 flex flex-col justify-between bg-[#FFF8F6] border-r border-orange-100 sticky top-0 z-50 shadow-[4px_0_40px_-12px_rgba(255,87,34,0.05)]"
    >
      <div className="flex flex-col h-full">
        {/* Brand Header */}
        <div className="flex items-center gap-3.5 px-2 mb-10">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="h-11 w-11 rounded-2xl bg-[#FF5722] flex items-center justify-center text-white shadow-lg shadow-orange-200"
          >
            <ShieldCheck className="h-6 w-6" strokeWidth={2.5} />
          </motion.div>
          <div>
            <h1 className="text-[19px] font-black tracking-tight text-[#1A1A1A] leading-none mb-1">FaceVault</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF5722] font-bold">Secure Core</p>
          </div>
        </div>

        {/* User Profile Summary - Floating Card Style */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="p-4 rounded-[20px] bg-white shadow-sm border border-orange-100/60 flex items-center gap-4 group cursor-default transition-all duration-300 hover:shadow-md hover:border-orange-200">
            <div className="h-11 w-11 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 font-bold text-sm border-[3px] border-white shadow-sm group-hover:bg-[#FF5722] group-hover:text-white transition-colors duration-300">
              {user?.fullName?.[0] || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-[14px] font-bold text-[#1A1A1A] truncate leading-tight">
                {user?.fullName || user?.email?.split('@')[0] || 'Staff Member'}
              </p>
              <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5">{user?.role ? `${user.role} Manager` : 'Branch Manager'}</p>
            </div>
          </div>
        </motion.div>

        {/* Navigation */}
        <motion.nav
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex-1 space-y-8 overflow-y-auto pr-2 custom-scrollbar"
        >
          {navSections.map((section) => (
            <motion.div key={section.title} variants={itemVariants} className="space-y-1">
              <h3 className="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-3">
                {section.title}
              </h3>
              <div className="space-y-1">
                {section.items.map(({ label, icon: Icon, path }) => (
                  <NavLink
                    key={path}
                    to={path}
                    className={({ isActive }) =>
                      `flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all duration-200 group relative overflow-hidden ${isActive
                        ? 'text-[#FF5722] font-semibold bg-white shadow-sm border border-orange-100'
                        : 'text-slate-600 hover:text-[#1A1A1A] hover:bg-white/60'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-[22px] w-[22px] transition-transform duration-300 ${isActive ? 'scale-105' : 'group-hover:scale-110'}`}
                          strokeWidth={isActive ? 2.5 : 2}
                        />
                        <span className="text-[14px] tracking-tight">{label}</span>
                        {isActive && (
                          <motion.div
                            layoutId="activeIndicator"
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-[#FF5722] rounded-r-full"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.nav>
      </div>

      {/* Footer */}
      <div className="pt-6">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50/50 transition-colors group"
        >
          <LogOut className="h-5 w-5 transition-transform group-hover:-translate-x-1" strokeWidth={2} />
          <span className="text-[14px] font-medium">Log Out</span>
        </motion.button>
      </div>
    </motion.aside>
  )
}

export default Sidebar
