// IssuesManagement page hosts creation controls and action placeholders.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { X } from 'lucide-react'

const getPriorityColor = (priority) => {
  const colors = {
    'Critical': { bg: '#FFF1F2', text: '#E11D48', border: '#FFE4E6' },
    'High': { bg: '#FFF7ED', text: '#EA580C', border: '#FFEDD5' },
    'Medium': { bg: '#FEF3C7', text: '#D97706', border: '#FEF3C7' },
    'Low': { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0' },
  }
  return colors[priority] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const getStatusColor = (status) => {
  const colors = {
    'Open': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
    'In Progress': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
    'Resolved': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'Closed': { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' },
  }
  return colors[status] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const IssuesManagement = () => {
  const [issues, setIssues] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newIssue, setNewIssue] = useState({
    title: '',
    department: 'Operations',
    owner: '',
    priority: 'High',
    description: '',
    customer_name: '',
    branch: ''
  })
  const { user } = useAuth()

  const openIssues = issues.filter(i => i.status === 'Open').length
  const inProgress = issues.filter(i => i.status === 'In Progress').length
  const resolvedToday = issues.filter(i => i.status === 'Resolved').length
  const slaCompliance = issues.length > 0 ? Math.round((resolvedToday / issues.length) * 100) : 94

  useEffect(() => {
    fetchIssues()
  }, [user?.branch])

  const fetchIssues = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/issues-management', {
        params: {
          branch: user?.branch || undefined,
        },
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })

      if (response.data?.success && Array.isArray(response.data.issues)) {
        setIssues(response.data.issues)
      }
    } catch (_) {
      // keep empty state on error
    }
  }

  const handleCreateIssue = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const issueData = {
        ...newIssue,
        branch: user?.branch || newIssue.branch,
        status: 'Open'
      }

      const response = await axios.post('http://localhost:5000/api/issues-management', issueData, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })

      if (response.data?.success) {
        // Refresh the list
        await fetchIssues()
        // Close modal and reset form
        setShowModal(false)
        setNewIssue({
          title: '',
          department: 'Operations',
          owner: '',
          priority: 'High',
          description: '',
          customer_name: '',
          branch: ''
        })
      }
    } catch (error) {
      console.error('Failed to create issue:', error)
      alert('Failed to create issue. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout title="Issues Management">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Issue Resolution Center</h2>
            <p className="text-sm text-[#5E5E5E]">Capture and resolve operational problems</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary">Export Report</Button>
            <Button variant="primary" onClick={() => setShowModal(true)}>New Issue</Button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#1A1A1A]">Issue Statistics</h3>
            <span className="text-xs text-[#5E5E5E]">Last updated: 1 min ago</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-2xl p-5 bg-gradient-to-br from-rose-500 to-red-600 shadow-lg shadow-rose-200 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-[11px] font-black uppercase tracking-widest opacity-80">Open Issues</p>
                  <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                </div>
                <p className="text-3xl font-black tracking-tight">{openIssues}</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-orange-400 to-amber-500 shadow-lg shadow-orange-200 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">In Progress</p>
                <p className="text-3xl font-black tracking-tight">{inProgress}</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path></svg>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-teal-400 to-emerald-500 shadow-lg shadow-teal-200 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Resolved</p>
                <p className="text-3xl font-black tracking-tight">{resolvedToday}</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-200 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Compliance</p>
                <p className="text-3xl font-black tracking-tight">{slaCompliance}%</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Issues List */}
        {issues.length > 0 && (
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F2D7C9] bg-[#FFF7ED]/30">
              <h3 className="font-bold text-[#1A1A1A]">Recent Issues</h3>
            </div>
            <div className="p-6 space-y-3">
              {issues.slice(0, 10).map(issue => {
                const priorityColors = getPriorityColor(issue.priority)
                const statusColors = getStatusColor(issue.status)
                return (
                  <div key={issue.id} className="flex items-center justify-between p-4 rounded-lg bg-[#F3F4F6] hover:bg-[#FFF7ED]/50 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-[#1A1A1A]">{issue.title}</p>
                      <p className="text-xs text-[#5E5E5E]">{issue.customer_name} • {issue.branch} • {issue.owner}</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full border" style={{ backgroundColor: priorityColors.bg, color: priorityColors.text, borderColor: priorityColors.border }}>
                        {issue.priority}
                      </span>
                      <span className="px-2 py-1 text-xs font-semibold rounded-full border" style={{ backgroundColor: statusColors.bg, color: statusColors.text, borderColor: statusColors.border }}>
                        {issue.status}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Create Issue Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9] sticky top-0 bg-white">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Create New Issue</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#5E5E5E] hover:text-[#1A1A1A] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateIssue} className="p-6 space-y-4">
              <Input
                label="Issue Title"
                placeholder="Describe the incident"
                value={newIssue.title}
                onChange={(e) => setNewIssue({ ...newIssue, title: e.target.value })}
                required
              />

              <Input
                label="Customer Name"
                placeholder="Enter customer name"
                value={newIssue.customer_name}
                onChange={(e) => setNewIssue({ ...newIssue, customer_name: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Department</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Operations', 'Customer Support', 'IT', 'Security'].map((dept) => (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setNewIssue({ ...newIssue, department: dept })}
                      className={`px-3 py-2 text-sm font-medium rounded-lg border transition-all duration-200 ${newIssue.department === dept
                        ? 'bg-[#EF4444] text-white border-[#EF4444]'
                        : 'bg-white text-[#5E5E5E] border-[#F2D7C9] hover:bg-[#F3F4F6]'
                        }`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Assigned Owner"
                placeholder="Responsible person"
                value={newIssue.owner}
                onChange={(e) => setNewIssue({ ...newIssue, owner: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Priority Level</label>
                <div className="flex gap-2">
                  {['Critical', 'High', 'Medium', 'Low'].map((priority) => {
                    const colors = getPriorityColor(priority)
                    return (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setNewIssue({ ...newIssue, priority })}
                        className={`px-3 py-2 text-xs font-semibold rounded-full border transition-all duration-200 ${newIssue.priority === priority
                          ? ''
                          : 'opacity-50 hover:opacity-100'
                          }`}
                        style={{
                          backgroundColor: newIssue.priority === priority ? colors.bg : 'white',
                          color: newIssue.priority === priority ? colors.text : '#5E5E5E',
                          borderColor: newIssue.priority === priority ? colors.border : '#F2D7C9'
                        }}
                      >
                        {priority}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Issue Description</label>
                <textarea
                  className="w-full rounded-xl border border-[#F2D7C9] p-3 text-sm text-[#1A1A1A] bg-white focus:outline-none focus:ring-2 focus:ring-[#EF4444]/20 focus:border-[#EF4444]"
                  rows={4}
                  placeholder="Add context, impacted customers, timeline..."
                  value={newIssue.description}
                  onChange={(e) => setNewIssue({ ...newIssue, description: e.target.value })}
                  required
                />
                <div className="mt-2 text-xs text-[#5E5E5E]">Include affected systems and customer impact</div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={saving}
                  className="flex-1"
                >
                  {saving ? 'Creating...' : 'Create Issue'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default IssuesManagement
