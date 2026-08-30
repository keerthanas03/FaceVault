// Notifications page shows user alerts and system notifications.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../context/AuthContext'
import { X, Check } from 'lucide-react'

const getNotificationColor = (type) => {
  const colors = {
    'alert': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
    'warning': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
    'info': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'success': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
  }
  return colors[type] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const Notifications = () => {
  const [notifications, setNotifications] = useState([])
  const [showSettings, setShowSettings] = useState(false)
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    alertNotifications: true,
    warningNotifications: true,
    infoNotifications: false
  })
  const { user } = useAuth()

  useEffect(() => {
    fetchNotifications()
  }, [user?.branch])

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/notifications', {
        params: {
          branch: user?.branch || undefined,
        },
        headers: {
          Authorization: `Bearer ${user?.accessToken}`
        }
      })

      if (response.data?.success && Array.isArray(response.data.notifications)) {
        setNotifications(response.data.notifications)
      }
    } catch (_) {
      // keep empty state on error
    }
  }

  const handleMarkAllRead = () => {
    // In a real app, this would update the database
    setNotifications(notifications.map(n => ({ ...n, read: true })))
    alert('All notifications marked as read')
  }

  const handleMarkAsRead = async (id) => {
    try {
      await axios.post('http://localhost:5000/api/notifications/read', { ids: [id] }, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })
      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ))
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteNotification = async (id) => {
    try {
      await axios.post('http://localhost:5000/api/notifications/delete', { ids: [id] }, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })
      setNotifications(notifications.filter(n => n.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  const handleSaveSettings = (e) => {
    e.preventDefault()
    // In a real app, this would save to the database
    console.log('Saving settings:', settings)
    alert('Notification settings saved!')
    setShowSettings(false)
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <Layout title="Notifications">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Alerts & Notifications</h2>
            <p className="text-sm text-[#5E5E5E]">
              System updates and user alerts
              {unreadCount > 0 && (
                <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-[#EF4444] text-white">
                  {unreadCount} unread
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleMarkAllRead}>Mark All Read</Button>
            <Button variant="primary" onClick={() => setShowSettings(true)}>Settings</Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Total Alerts</p>
              <p className="text-3xl font-black tracking-tight">{notifications.length}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-rose-500 to-red-500 shadow-lg shadow-rose-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Unread</p>
              <p className="text-3xl font-black tracking-tight">{unreadCount}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">System</p>
              <p className="text-3xl font-black tracking-tight">{notifications.filter(n => n.type === 'alert' || n.type === 'warning').length}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-slate-600 to-slate-800 shadow-lg shadow-slate-300 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Archived</p>
              <p className="text-3xl font-black tracking-tight">0</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-dashed border-slate-300 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-blue-500 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-2">All Caught Up!</h3>
              <p className="text-slate-500 max-w-sm">
                You have no pending notifications. Enjoy your day!
              </p>
            </div>
          ) : (
            notifications.map((notif) => {
              const colors = getNotificationColor(notif.type)
              return (
                <div
                  key={notif.id}
                  className={`bg-white rounded-xl border shadow-sm p-6 transition-all ${notif.read
                    ? 'border-[#F2D7C9] opacity-60'
                    : 'border-[#FF8C00] shadow-md'
                    }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${colors.text}20` }}>
                      <div className="w-5 h-5 rounded-full" style={{ backgroundColor: colors.text }}></div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-[#1A1A1A]">{notif.title}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#5E5E5E]">{notif.created_at}</span>
                          {!notif.read && (
                            <button
                              onClick={() => handleMarkAsRead(notif.id)}
                              className="p-1 rounded-full hover:bg-[#D1FAE5] text-[#10B981] transition-colors"
                              title="Mark as read"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteNotification(notif.id)}
                            className="p-1 rounded-full hover:bg-[#FEE2E2] text-[#DC2626] transition-colors"
                            title="Delete notification"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#5E5E5E] mb-3">{notif.message}</p>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border" style={{ backgroundColor: colors.bg, color: colors.text, borderColor: colors.border }}>
                          {notif.type}
                        </span>
                        {notif.branch && (
                          <span className="text-xs text-[#5E5E5E]">• {notif.branch}</span>
                        )}
                        {notif.read && (
                          <span className="text-xs text-[#10B981] font-semibold">• Read</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9]">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Notification Settings</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="text-[#5E5E5E] hover:text-[#1A1A1A] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="p-6 space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#F3F4F6]">
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Email Notifications</p>
                    <p className="text-xs text-[#5E5E5E]">Receive notifications via email</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.emailNotifications}
                      onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#FF8C00]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF8C00]"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[#F3F4F6]">
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Push Notifications</p>
                    <p className="text-xs text-[#5E5E5E]">Receive push notifications</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.pushNotifications}
                      onChange={(e) => setSettings({ ...settings, pushNotifications: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#FF8C00]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF8C00]"></div>
                  </label>
                </div>

                <div className="border-t border-[#F2D7C9] pt-4 mt-4">
                  <p className="font-medium text-[#1A1A1A] mb-3">Notification Types</p>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#5E5E5E]">Alert Notifications</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.alertNotifications}
                          onChange={(e) => setSettings({ ...settings, alertNotifications: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#FF8C00]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF8C00]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#5E5E5E]">Warning Notifications</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.warningNotifications}
                          onChange={(e) => setSettings({ ...settings, warningNotifications: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#FF8C00]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF8C00]"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#5E5E5E]">Info Notifications</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.infoNotifications}
                          onChange={(e) => setSettings({ ...settings, infoNotifications: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#FF8C00]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF8C00]"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowSettings(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                >
                  Save Settings
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default Notifications
