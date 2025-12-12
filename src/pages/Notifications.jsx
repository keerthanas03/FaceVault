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

  const handleMarkAsRead = (id) => {
    // In a real app, this would update the database
    setNotifications(notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    ))
  }

  const handleDeleteNotification = (id) => {
    // In a real app, this would delete from the database
    setNotifications(notifications.filter(n => n.id !== id))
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

        <div className="grid gap-4">
          {notifications.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-8 text-center">
              <p className="text-[#5E5E5E]">No notifications.</p>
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
