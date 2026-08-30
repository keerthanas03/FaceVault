// Topbar displays the page heading, search, and quick actions across the app.
import PropTypes from 'prop-types'
import { BellRing, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Topbar = ({ title, subtitle }) => {
  const { user } = useAuth()

  const getInitials = () => {
    if (!user?.fullName) {
      if (user?.email) return user.email.substring(0, 2).toUpperCase()
      return 'AU'
    }
    const names = user.fullName.split(' ')
    return names.length >= 2
      ? `${names[0][0]}${names[1][0]}`.toUpperCase()
      : names[0].substring(0, 2).toUpperCase()
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-6 px-4 py-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm font-medium text-slate-500">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden lg:flex items-center gap-3 px-4 py-2.5 bg-white/40 backdrop-blur-md border border-white/50 rounded-2xl shadow-sm w-72 group focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:border-orange-500 transition-all duration-200">
          <Search className="h-4.5 w-4.5 text-slate-400 group-hover:text-slate-600" />
          <input
            type="text"
            placeholder="Search commands..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center h-5 px-1.5 font-sans text-[10px] font-medium text-slate-400 bg-white/50 border border-slate-200 rounded-md">⌘K</kbd>
        </div>

        <div className="flex items-center gap-2">
          <button className="relative h-11 w-11 flex items-center justify-center rounded-xl bg-white/40 backdrop-blur-md border border-white/50 text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-all duration-200 group">
            <BellRing className="h-5 w-5" />
            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
          </button>

          <div className="flex items-center gap-3 pl-2 ml-2 border-l border-slate-200/60">
            <div className="flex flex-col items-end">
              <p className="text-sm font-bold text-slate-900">{user?.fullName || user?.email?.split('@')[0] || 'Staff Member'}</p>
              <p className="text-[11px] font-bold text-orange-600/80 uppercase tracking-wider leading-none">{user?.role || 'Staff'}</p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-orange-100 ring-2 ring-white">
              {getInitials()}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

Topbar.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
}

export default Topbar
