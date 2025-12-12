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
    'Critical': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
    'High': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
    'Medium': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'Low': { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' },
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

      const response = await axios.post('http://localhost:5000/api/issues-management', issueData)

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
            <div className="text-center p-4 rounded-lg bg-[#FEE2E2]/30 border border-[#FEE2E2]/50">
              <p className="text-2xl font-bold text-[#EF4444]">{openIssues}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Open Issues</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#FEF3C7]/30 border border-[#FEF3C7]/50">
              <p className="text-2xl font-bold text-[#F59E0B]">{inProgress}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">In Progress</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#D1FAE5]/30 border border-[#D1FAE5]/50">
              <p className="text-2xl font-bold text-[#10B981]">{resolvedToday}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Resolved Today</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#DBEAFE]/30 border border-[#DBEAFE]/50">
              <p className="text-2xl font-bold text-[#3B82F6]">{slaCompliance}%</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">SLA Compliance</p>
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
