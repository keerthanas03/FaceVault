// PendingRequests tracks onboarding or recognition requests awaiting approval.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../context/AuthContext'
import { X } from 'lucide-react'

const columns = [
  { key: 'id', label: 'Request ID' },
  { key: 'customer', label: 'Customer Name' },
  { key: 'department', label: 'Department' },
  { key: 'status', label: 'Status' },
  { key: 'updated', label: 'Last Updated' },
]

const getStatusColor = (status) => {
  const colors = {
    'Review': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
    'Pending Docs': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'Awaiting RM': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
  }
  return colors[status] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const getPriorityColor = (priority) => {
  const colors = {
    'critical': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
    'high': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
    'medium': { bg: '#E0E7FF', text: '#6366F1', border: '#6366F1' },
    'low': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
  }
  return colors[priority] || colors.medium
}

const getDepartmentColor = (department) => {
  const colors = {
    'KYC': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'Priority Banking': { bg: '#F3E8FF', text: '#8B5CF6', border: '#8B5CF6' },
    'Corporate': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
  }
  return colors[department] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const PendingRequests = () => {
  const [rows, setRows] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newRequest, setNewRequest] = useState({
    customer: '',
    department: 'KYC',
    priority: 'medium',
    status: 'Review',
    description: ''
  })
  const { user } = useAuth()

  const criticalCount = rows.filter((r) => r.priority === 'critical').length
  const highCount = rows.filter((r) => r.priority === 'high').length
  const mediumCount = rows.filter((r) => r.priority === 'medium').length
  const totalCount = rows.length

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/pending-requests', {
        params: {
          branch: user?.branch || undefined,
        },
      })
      if (response.data?.success && Array.isArray(response.data.requests)) {
        setRows(response.data.requests)
      }
    } catch (_) {
      // keep empty state on error
    }
  }

  const handleCreateRequest = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const response = await axios.post('http://localhost:5000/api/pending-requests', newRequest)

      if (response.data?.success) {
        // Refresh the list
        await fetchRequests()
        // Close modal and reset form
        setShowModal(false)
        setNewRequest({
          customer: '',
          department: 'KYC',
          priority: 'medium',
          status: 'Review',
          description: ''
        })
      }
    } catch (error) {
      console.error('Failed to create request:', error)
      alert('Failed to create request. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout title="Pending Customer Requests">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Request Queue</h2>
            <p className="text-sm text-[#5E5E5E]">Monitor onboarding and escalations</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary">Download CSV</Button>
            <Button variant="primary" onClick={() => setShowModal(true)}>New Request</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#DC2626]">{criticalCount}</p>
                <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Critical</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#FEE2E2] flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-[#DC2626] animate-pulse"></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#F59E0B]">{highCount}</p>
                <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">High</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#FEF3C7] flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-[#F59E0B]"></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#6366F1]">{mediumCount}</p>
                <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Medium</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#E0E7FF] flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-[#6366F1]"></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#1A1A1A]">{totalCount}</p>
                <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Total</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-[#6B7280]"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F2D7C9] bg-[#FFF7ED]/30">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1A1A1A]">Active Requests</h3>
              <span className="text-xs text-[#5E5E5E]">Auto-sorted by SLA breach risk</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#FFF1DF]">
                  {columns.map((column) => (
                    <th key={column.key} className="px-6 py-4 text-left text-xs font-bold text-[#1A1A1A] uppercase tracking-wider">
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2D7C9]">
                {rows.map((row) => {
                  const statusColors = getStatusColor(row.status)
                  const priorityColors = getPriorityColor(row.priority)
                  const departmentColors = getDepartmentColor(row.department)

                  return (
                    <tr key={row.id} className="hover:bg-[#FFF7ED]/50 transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-medium text-[#1A1A1A]">{row.id}</span>
                          <span
                            className="inline-flex px-2 py-1 text-xs font-semibold rounded-full border"
                            style={{
                              backgroundColor: priorityColors.bg,
                              color: priorityColors.text,
                              borderColor: priorityColors.border
                            }}
                          >
                            {row.priority}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-[#3B82F6]/20 flex items-center justify-center mr-3">
                            <span className="text-sm font-bold text-[#3B82F6]">
                              {row.customer.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <span className="font-medium text-[#1A1A1A]">{row.customer}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border"
                          style={{
                            backgroundColor: departmentColors.bg,
                            color: departmentColors.text,
                            borderColor: departmentColors.border
                          }}
                        >
                          {row.department}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border"
                          style={{
                            backgroundColor: statusColors.bg,
                            color: statusColors.text,
                            borderColor: statusColors.border
                          }}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#5E5E5E] text-sm">{row.updated}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#1A1A1A]">Quick Actions</h3>
            <span className="text-xs text-[#5E5E5E]">Syncs every 10 min</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="p-4 rounded-lg border border-[#F2D7C9] hover:bg-[#F3F4F6] transition-colors duration-200 text-left">
              <div className="w-8 h-8 rounded-lg bg-[#10B981]/20 flex items-center justify-center mb-2">
                <div className="w-4 h-4 rounded-full bg-[#10B981]"></div>
              </div>
              <p className="text-sm font-medium text-[#1A1A1A]">Approve Critical</p>
              <p className="text-xs text-[#5E5E5E]">Fast-track urgent requests</p>
            </button>
            <button className="p-4 rounded-lg border border-[#F2D7C9] hover:bg-[#F3F4F6] transition-colors duration-200 text-left">
              <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/20 flex items-center justify-center mb-2">
                <div className="w-4 h-4 rounded-full bg-[#F59E0B]"></div>
              </div>
              <p className="text-sm font-medium text-[#1A1A1A]">Request Documents</p>
              <p className="text-xs text-[#5E5E5E]">Send reminders to customers</p>
            </button>
            <button className="p-4 rounded-lg border border-[#F2D7C9] hover:bg-[#F3F4F6] transition-colors duration-200 text-left">
              <div className="w-8 h-8 rounded-lg bg-[#EF4444]/20 flex items-center justify-center mb-2">
                <div className="w-4 h-4 rounded-full bg-[#EF4444]"></div>
              </div>
              <p className="text-sm font-medium text-[#1A1A1A]">Escalate</p>
              <p className="text-xs text-[#5E5E5E]">Forward to management</p>
            </button>
          </div>
        </div>
      </div>

      {/* Create Request Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9]">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Create New Request</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#5E5E5E] hover:text-[#1A1A1A] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="p-6 space-y-4">
              <Input
                label="Customer Name"
                placeholder="Enter customer name"
                value={newRequest.customer}
                onChange={(e) => setNewRequest({ ...newRequest, customer: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Department</label>
                <select
                  value={newRequest.department}
                  onChange={(e) => setNewRequest({ ...newRequest, department: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#F2D7C9] bg-white text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#FF8C00] focus:border-transparent"
                  required
                >
                  <option value="KYC">KYC</option>
                  <option value="Priority Banking">Priority Banking</option>
                  <option value="Corporate">Corporate</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Priority</label>
                <div className="flex gap-2">
                  {['critical', 'high', 'medium', 'low'].map((priority) => {
                    const colors = getPriorityColor(priority)
                    return (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setNewRequest({ ...newRequest, priority })}
                        className={`px-3 py-2 text-xs font-semibold rounded-full border transition-all duration-200 capitalize ${newRequest.priority === priority ? '' : 'opacity-50 hover:opacity-100'
                          }`}
                        style={{
                          backgroundColor: newRequest.priority === priority ? colors.bg : 'white',
                          color: newRequest.priority === priority ? colors.text : '#5E5E5E',
                          borderColor: newRequest.priority === priority ? colors.border : '#F2D7C9'
                        }}
                      >
                        {priority}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Status</label>
                <select
                  value={newRequest.status}
                  onChange={(e) => setNewRequest({ ...newRequest, status: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#F2D7C9] bg-white text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#FF8C00] focus:border-transparent"
                  required
                >
                  <option value="Review">Review</option>
                  <option value="Pending Docs">Pending Docs</option>
                  <option value="Awaiting RM">Awaiting RM</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Description</label>
                <textarea
                  className="w-full rounded-xl border border-[#F2D7C9] p-3 text-sm text-[#1A1A1A] bg-white focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/20 focus:border-[#FF8C00]"
                  rows={3}
                  placeholder="Add request details..."
                  value={newRequest.description}
                  onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                />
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
                  {saving ? 'Creating...' : 'Create Request'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default PendingRequests
