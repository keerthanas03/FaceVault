// ProfileSettings page allows users to update personal preferences and password.
import { useState, useEffect } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { Download, Save, Lock, User } from 'lucide-react'

const ProfileSettings = () => {
  const { user, login } = useAuth()

  // Profile state
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    role: '',
    branch: ''
  })

  // Password state
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Preferences state
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: false,
    smsAlerts: true,
    darkMode: false,
    compactView: false,
    showTooltips: true
  })

  // UI state
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  // Fetch profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.email) {
        setMessage({ type: 'error', text: 'No user email found. Please logout and login again.' })
        setLoading(false)
        return
      }

      console.log('Fetching profile for email:', user.email)

      try {
        const response = await axios.get('http://localhost:5000/api/profile', {
          params: { email: user.email },
          headers: { Authorization: `Bearer ${user?.accessToken}` }
        })

        if (response.data?.success) {
          const profileData = response.data.profile
          setProfile({
            full_name: profileData.full_name || '',
            email: profileData.email || '',
            role: profileData.role || '',
            branch: profileData.branch || ''
          })

          if (profileData.preferences) {
            setPreferences(profileData.preferences)
          }

          // SYNC: If the database name differs from the session name, update the session immediately
          // This ensures the Sidebar/Header updates to "Keerthana" as soon as this page loads
          if (profileData.full_name && profileData.full_name !== user?.fullName) {
            login({ ...user, fullName: profileData.full_name })
          }
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error)
        setMessage({
          type: 'error',
          text: `Profile not found for ${user.email}. Please add this email to the employees table in Supabase.`
        })
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [user?.email])

  // Handle profile update
  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ type: '', text: '' })

    try {
      const response = await axios.put('http://localhost:5000/api/profile', {
        email: user.email,
        full_name: profile.full_name
      }, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })

      if (response.data?.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' })
        // Update user in AuthContext
        login({ ...user, fullName: profile.full_name })
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update profile' })
    } finally {
      setSaving(false)
    }
  }

  // Handle password change
  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ type: '', text: '' })

    // Validate passwords
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' })
      setSaving(false)
      return
    }

    if (passwords.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters' })
      setSaving(false)
      return
    }

    try {
      const response = await axios.post('http://localhost:5000/api/profile/change-password', {
        email: user.email,
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      }, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })

      if (response.data?.success) {
        setMessage({ type: 'success', text: 'Password changed successfully!' })
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to change password' })
    } finally {
      setSaving(false)
    }
  }

  // Handle preference toggle
  const handlePreferenceToggle = async (key) => {
    const newPreferences = { ...preferences, [key]: !preferences[key] }
    setPreferences(newPreferences)

    try {
      await axios.put('http://localhost:5000/api/profile/preferences', {
        email: user.email,
        preferences: newPreferences
      }, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })
    } catch (error) {
      console.error('Failed to update preferences:', error)
      // Revert on error
      setPreferences(preferences)
    }
  }

  const handleExportData = () => {
    const data = {
      profile,
      preferences,
      exported_at: new Date().toISOString()
    }
    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `my_profile_data_${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  // Get initials for avatar
  const getInitials = () => {
    if (!profile.full_name) return 'AN'
    const names = profile.full_name.split(' ')
    return names.length >= 2
      ? `${names[0][0]}${names[1][0]}`.toUpperCase()
      : names[0].substring(0, 2).toUpperCase()
  }

  if (loading) {
    return (
      <Layout title="Profile Settings">
        <div className="flex items-center justify-center h-64">
          <p className="text-[#5E5E5E]">Loading profile...</p>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Profile Settings">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Account Management</h2>
            <p className="text-sm text-[#5E5E5E]">Manage your profile and security settings</p>
          </div>
          <Button variant="secondary" onClick={handleExportData} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export My Data
          </Button>
        </div>

        {message.text && (
          <div className={`p-4 rounded-lg flex items-center justify-between ${message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            <span>{message.text}</span>
            <button onClick={() => setMessage({ type: '', text: '' })} className="text-current hover:opacity-75">
              <span className="sr-only">Dismiss</span>
              ×
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-indigo-100 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Personal Details</h3>
                  <p className="text-xs text-blue-100 opacity-90">Update your visible profile information</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="p-6 space-y-6">
              <div className="flex items-center gap-4 p-6 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-16 bg-white/10 rounded-bl-full -mr-8 -mt-8"></div>
                <div className="w-16 h-16 rounded-full bg-white text-violet-600 flex items-center justify-center border-4 border-white/30 shadow-inner z-10">
                  <span className="text-xl font-black">{getInitials()}</span>
                </div>
                <div className="z-10">
                  <p className="font-bold text-lg leading-tight">{profile.full_name || 'User'}</p>
                  <p className="text-sm text-violet-100 font-medium">{profile.role || 'Employee'}</p>
                  <p className="text-xs text-violet-200 mt-0.5 opacity-80">{profile.email}</p>
                </div>
              </div>

              <Input
                label="Full Name"
                placeholder="Full Name"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              />
              <Input
                label="Email"
                type="email"
                placeholder="Email"
                value={profile.email}
                disabled
              />
              <Input
                label="Title/Role"
                placeholder="Role"
                value={profile.role}
                disabled
              />
              <Input
                label="Branch"
                placeholder="Branch"
                value={profile.branch}
                disabled
              />

              <div className="pt-4 border-t border-[#F2D7C9]">
                <Button type="submit" className="w-full flex items-center justify-center gap-2" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-rose-100 bg-gradient-to-r from-rose-500 to-red-600 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                  <Lock className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Security Settings</h3>
                  <p className="text-xs text-rose-100 opacity-90">Manage your password and security preferences</p>
                </div>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="p-6 space-y-6">
              <div>
                <h4 className="font-bold text-[#1A1A1A] mb-4">Change Password</h4>
                <div className="space-y-4">
                  <Input
                    label="Current Password"
                    type="password"
                    placeholder="••••••••"
                    value={passwords.currentPassword}
                    onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  />
                  <Input
                    label="New Password"
                    type="password"
                    placeholder="••••••••"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    placeholder="••••••••"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  />
                </div>
                <div className="mt-4 p-3 rounded-lg bg-[#F3F4F6]">
                  <p className="text-xs text-[#5E5E5E] mb-2">Password requirements:</p>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#5E5E5E]">
                      <div className={`w-2 h-2 rounded-full ${passwords.newPassword.length >= 8 ? 'bg-[#10B981]' : 'bg-gray-300'}`}></div>
                      <span>At least 8 characters</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#5E5E5E]">
                      <div className={`w-2 h-2 rounded-full ${/[A-Z]/.test(passwords.newPassword) && /[a-z]/.test(passwords.newPassword) ? 'bg-[#10B981]' : 'bg-gray-300'}`}></div>
                      <span>Contains uppercase and lowercase</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#5E5E5E]">
                      <div className={`w-2 h-2 rounded-full ${/[0-9]/.test(passwords.newPassword) && /[^A-Za-z0-9]/.test(passwords.newPassword) ? 'bg-[#10B981]' : 'bg-gray-300'}`}></div>
                      <span>Includes numbers and special characters</span>
                    </div>
                  </div>
                </div>
                <Button type="submit" variant="secondary" className="w-full mt-4 flex items-center justify-center gap-2" disabled={saving}>
                  <Lock className="h-4 w-4" />
                  {saving ? 'Updating...' : 'Update Password'}
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#1A1A1A]">Preferences</h3>
            <span className="text-xs text-[#5E5E5E]">Customize your experience</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-bold text-[#1A1A1A] mb-3">Notifications</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1A1A1A]">Email Notifications</span>
                  <button
                    type="button"
                    onClick={() => handlePreferenceToggle('emailNotifications')}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${preferences.emailNotifications ? 'bg-[#8B5CF6]' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${preferences.emailNotifications ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1A1A1A]">Push Notifications</span>
                  <button
                    type="button"
                    onClick={() => handlePreferenceToggle('pushNotifications')}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${preferences.pushNotifications ? 'bg-[#8B5CF6]' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${preferences.pushNotifications ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1A1A1A]">SMS Alerts</span>
                  <button
                    type="button"
                    onClick={() => handlePreferenceToggle('smsAlerts')}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${preferences.smsAlerts ? 'bg-[#F59E0B]' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${preferences.smsAlerts ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#1A1A1A] mb-3">Display</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1A1A1A]">Dark Mode</span>
                  <button
                    type="button"
                    onClick={() => handlePreferenceToggle('darkMode')}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${preferences.darkMode ? 'bg-[#8B5CF6]' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${preferences.darkMode ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1A1A1A]">Compact View</span>
                  <button
                    type="button"
                    onClick={() => handlePreferenceToggle('compactView')}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${preferences.compactView ? 'bg-[#8B5CF6]' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${preferences.compactView ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1A1A1A]">Show Tooltips</span>
                  <button
                    type="button"
                    onClick={() => handlePreferenceToggle('showTooltips')}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${preferences.showTooltips ? 'bg-[#10B981]' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${preferences.showTooltips ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default ProfileSettings
