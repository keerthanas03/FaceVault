// BranchSettings provides configuration placeholders for thresholds and branch preferences.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { Save, RotateCcw } from 'lucide-react'

const BranchSettings = () => {
  const [settings, setSettings] = useState({
    recognition_sensitivity: 75,
    priority_sla_minutes: 5,
    auto_escalation_enabled: true,
    notification_preferences: {
      email: true,
      sms: false,
      push: true,
    },
    experience_mode: 'Balanced'
  })
  const [saving, setSaving] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    fetchSettings()
  }, [user?.branch])

  const fetchSettings = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/branch-settings', {
        params: {
          branch: user?.branch || undefined,
        },
      })

      if (response.data?.success) {
        setSettings({
          ...settings, // keep defaults if fields missing
          ...response.data.settings
        })
      }
    } catch (_) {
      // keep defaults on error
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await axios.post('http://localhost:5000/api/branch-settings', {
        branch: user?.branch,
        ...settings
      })

      if (response.data?.success) {
        alert('Branch settings saved successfully!')
      } else {
        alert('Failed to save settings: ' + response.data?.message)
      }
    } catch (error) {
      alert('Failed to save settings. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset settings to default?')) {
      setSettings({
        recognition_sensitivity: 75,
        priority_sla_minutes: 5,
        auto_escalation_enabled: true,
        notification_preferences: {
          email: true,
          sms: false,
          push: true,
        },
        experience_mode: 'Balanced'
      })
    }
  }

  return (
    <Layout title="Branch Settings">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Configuration Management</h2>
            <p className="text-sm text-[#5E5E5E]">Tune thresholds and preferences for experience programs</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleReset} className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset to Default
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={saving} className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save All Changes'}
            </Button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-blue-100 bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>
                </div>
                <div>
                  <h3 className="font-bold text-lg">Threshold Controls</h3>
                  <p className="text-xs text-blue-100 opacity-90">Recognition sensitivity and alert levels</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <Input
                  label="Recognition Sensitivity"
                  placeholder="0 - 100"
                  value={settings.recognition_sensitivity}
                  onChange={(e) => setSettings(prev => ({ ...prev, recognition_sensitivity: parseInt(e.target.value) || 0 }))}
                  type="number"
                  min="0"
                  max="100"
                />
                <div className="mt-2 flex items-center justify-between text-xs text-[#5E5E5E]">
                  <span>Lower = More Sensitive</span>
                  <span>Current: {settings.recognition_sensitivity}</span>
                </div>
              </div>

              <div>
                <Input
                  label="Priority Alert SLA (minutes)"
                  placeholder="05"
                  value={settings.priority_sla_minutes}
                  onChange={(e) => setSettings(prev => ({ ...prev, priority_sla_minutes: parseInt(e.target.value) || 0 }))}
                  type="number"
                  min="1"
                />
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#3B82F6] rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((settings.priority_sla_minutes / 15) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-[#5E5E5E]">{settings.priority_sla_minutes} min</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Experience Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Balanced', 'Conservative', 'Aggressive'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setSettings(prev => ({ ...prev, experience_mode: mode }))}
                      className={`px-3 py-2 text-sm font-medium rounded-lg border transition-all duration-200 ${settings.experience_mode === mode
                        ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                        : 'bg-white text-[#5E5E5E] border-[#F2D7C9] hover:bg-[#F3F4F6]'
                        }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                </div>
                <div>
                  <h3 className="font-bold text-lg">Notification Preferences</h3>
                  <p className="text-xs text-emerald-100 opacity-90">Alert channels and escalation rules</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-3">Alert Channels</label>
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-lg border border-[#F2D7C9] hover:bg-[#F3F4F6] cursor-pointer">
                    <span className="text-sm font-medium text-[#1A1A1A]">Email Notifications</span>
                    <input
                      type="checkbox"
                      checked={settings.notification_preferences?.email || false}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        notification_preferences: {
                          ...prev.notification_preferences,
                          email: e.target.checked
                        }
                      }))}
                      className="w-4 h-4 text-[#3B82F6] rounded focus:ring-[#3B82F6]/20"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 rounded-lg border border-[#F2D7C9] hover:bg-[#F3F4F6] cursor-pointer">
                    <span className="text-sm font-medium text-[#1A1A1A]">SMS Alerts</span>
                    <input
                      type="checkbox"
                      checked={settings.notification_preferences?.sms || false}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        notification_preferences: {
                          ...prev.notification_preferences,
                          sms: e.target.checked
                        }
                      }))}
                      className="w-4 h-4 text-[#3B82F6] rounded focus:ring-[#3B82F6]/20"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 rounded-lg border border-[#F2D7C9] hover:bg-[#F3F4F6] cursor-pointer">
                    <span className="text-sm font-medium text-[#1A1A1A]">Push Notifications</span>
                    <input
                      type="checkbox"
                      checked={settings.notification_preferences?.push || false}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        notification_preferences: {
                          ...prev.notification_preferences,
                          push: e.target.checked
                        }
                      }))}
                      className="w-4 h-4 text-[#3B82F6] rounded focus:ring-[#3B82F6]/20"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between p-3 rounded-lg border border-[#F2D7C9] hover:bg-[#F3F4F6] cursor-pointer">
                  <div>
                    <span className="text-sm font-medium text-[#1A1A1A]">Auto-Escalation</span>
                    <p className="text-xs text-[#5E5E5E] mt-1">Automatically escalate unresolved alerts</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.auto_escalation_enabled || false}
                    onChange={(e) => setSettings(prev => ({ ...prev, auto_escalation_enabled: e.target.checked }))}
                    className="w-4 h-4 text-[#3B82F6] rounded focus:ring-[#3B82F6]/20"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default BranchSettings
