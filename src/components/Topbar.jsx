// Topbar displays the page heading, search, and quick actions across the app.
import PropTypes from 'prop-types'
import { BellRing, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Topbar = ({ title, subtitle }) => {
  const { user } = useAuth()

  // Get initials from user's full name
  const getInitials = () => {
    if (!user?.fullName) return 'AN'
    const names = user.fullName.split(' ')
    return names.length >= 2
      ? `${names[0][0]}${names[1][0]}`.toUpperCase()
      : names[0].substring(0, 2).toUpperCase()
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl glass-card px-6 py-4 smooth-shadow">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#5E5E5E] font-bold">FaceVault</p>
        <h1 className="text-2xl font-semibold text-[#1A1A1A]">{title}</h1>
        {subtitle && <p className="text-sm text-[#5E5E5E]">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 rounded-xl border border-[#F2D7C9] bg-white px-4 py-3">
          <Search className="h-4 w-4 text-[#5E5E5E]" />
          <input
            type="text"
            placeholder="Search modules"
            className="bg-transparent text-sm text-[#1A1A1A] placeholder:text-[#5E5E5E] focus:outline-none"
          />
        </div>
        <button className="h-11 w-11 flex items-center justify-center rounded-full border border-[#F2D7C9] bg-white text-[#5E5E5E] hover:text-[#1A1A1A] transition-all duration-300">
          <BellRing className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-3 rounded-xl border border-[#F2D7C9] bg-white px-4 py-3">
          <div className="h-10 w-10 rounded-full bg-[#FF8C00] text-white flex items-center justify-center font-semibold">
            {getInitials()}
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1A1A1A]">{user?.fullName || 'User'}</p>
            <p className="text-xs text-[#5E5E5E]">{user?.role || 'Employee'}</p>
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
