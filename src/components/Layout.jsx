// Layout composes the sidebar, shared topbar, and page content wrapper.
import PropTypes from 'prop-types'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const Layout = ({ title, subtitle, children }) => (
  <div className="flex min-h-screen">
    <Sidebar />
    <main className="flex-1 flex flex-col h-screen overflow-hidden">
      <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
        <div className="max-w-[1600px] mx-auto space-y-8 pb-12">
          <Topbar title={title} subtitle={subtitle} />
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </div>
      </div>
    </main>
  </div>
)

Layout.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  children: PropTypes.node.isRequired,
}

export default Layout
