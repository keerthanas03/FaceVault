// Layout composes the sidebar, shared topbar, and page content wrapper.
import PropTypes from 'prop-types'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const Layout = ({ title, subtitle, children }) => (
  <div className="min-h-screen bg-[#FFF7ED] text-[#1A1A1A]">
    <div className="flex">
      <Sidebar />
      <div className="flex-1">
        <div className="max-w-7xl mx-auto p-6 space-y-6">
          <Topbar title={title} subtitle={subtitle} />
          {children}
        </div>
      </div>
    </div>
  </div>
)

Layout.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  children: PropTypes.node.isRequired,
}

export default Layout
