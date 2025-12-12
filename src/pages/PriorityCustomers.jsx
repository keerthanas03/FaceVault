// PriorityCustomers page catalogues VIP, elderly, and irritation-risk customers.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../context/AuthContext'
import { X } from 'lucide-react'

const columns = [
  { key: 'segment', label: 'Segment' },
  { key: 'customer', label: 'Customer' },
  { key: 'branch', label: 'Primary Branch' },
  { key: 'status', label: 'Status' },
]

// Data will now come from backend API

const getSegmentColor = (segment) => {
  const colors = {
    'VIP': { bg: '#F3E8FF', text: '#8B5CF6', border: '#8B5CF6' },
    'Elderly': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'HNW': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'Irritated': { bg: '#FED7AA', text: '#F97316', border: '#F97316' },
  }
  return colors[segment] || { bg: '#F3F4F6', text: '#6B7280', border: '#6B7280' }
}

const getStatusColor = (status) => {
  const colors = {
    'VIP Concierge': { bg: '#EDE9FE', text: '#8B5CF6', border: '#8B5CF6' },
    'Needs Escort': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'Review Needed': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'Needs Resolution': { bg: '#FED7AA', text: '#F97316', border: '#F97316' },
  }
  return colors[status] || { bg: '#F3F4F6', text: '#6B7280', border: '#6B7280' }
}

const PriorityCustomers = () => {
  const [rows, setRows] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newCustomer, setNewCustomer] = useState({
    customer: '',
    segment: 'VIP',
    branch: '',
    status: 'VIP Concierge'
  })
  const { user } = useAuth()

  useEffect(() => {
    fetchPriorityCustomers()
  }, [])

  const fetchPriorityCustomers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/priority-customers', {
        params: {
          branch: user?.branch || undefined,
        },
      })
      if (response.data?.success && Array.isArray(response.data.customers)) {
        setRows(response.data.customers)
      }
    } catch (_) {
      // keep empty state on error
    }
  }

  const handleAddCustomer = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const response = await axios.post('http://localhost:5000/api/priority-customers', newCustomer)

      if (response.data?.success) {
        // Refresh the list
        await fetchPriorityCustomers()
        // Close modal and reset form
        setShowModal(false)
        setNewCustomer({
          customer: '',
          segment: 'VIP',
          branch: '',
          status: 'VIP Concierge'
        })
      }
    } catch (error) {
      console.error('Failed to add customer:', error)
      alert('Failed to add priority customer. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout title="Priority Customer Cohorts">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Segment Overview</h2>
            <p className="text-sm text-[#5E5E5E]">Auto-classified segments awaiting attention</p>
          </div>
          <Button variant="primary" onClick={() => setShowModal(true)}>Add Priority Customer</Button>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F2D7C9] bg-[#FFF7ED]/30">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1A1A1A]">Priority Customer Directory</h3>
              <span className="text-xs text-[#5E5E5E]">Last updated 2 mins ago</span>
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
                  const segmentColors = getSegmentColor(row.segment)
                  const statusColors = getStatusColor(row.status)

                  return (
                    <tr key={row.id} className="hover:bg-[#FFF7ED]/50 transition-colors duration-200">
                      <td className="px-6 py-4">
                        <span
                          className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border"
                          style={{
                            backgroundColor: segmentColors.bg,
                            color: segmentColors.text,
                            borderColor: segmentColors.border
                          }}
                        >
                          {row.segment}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-[#FF8C00]/20 flex items-center justify-center mr-3">
                            <span className="text-sm font-bold text-[#FF8C00]">
                              {row.customer.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <span className="font-medium text-[#1A1A1A]">{row.customer}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#1A1A1A]">{row.branch}</td>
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
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Priority Customer Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9]">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Add Priority Customer</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#5E5E5E] hover:text-[#1A1A1A] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
              <Input
                label="Customer Name"
                placeholder="Enter customer name"
                value={newCustomer.customer}
                onChange={(e) => setNewCustomer({ ...newCustomer, customer: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Segment</label>
                <select
                  value={newCustomer.segment}
                  onChange={(e) => setNewCustomer({ ...newCustomer, segment: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#F2D7C9] bg-white text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#FF8C00] focus:border-transparent"
                  required
                >
                  <option value="VIP">VIP</option>
                  <option value="HNW">HNW (High Net Worth)</option>
                  <option value="Elderly">Elderly</option>
                  <option value="Irritated">Irritated</option>
                </select>
              </div>

              <Input
                label="Primary Branch"
                placeholder="Enter branch name"
                value={newCustomer.branch}
                onChange={(e) => setNewCustomer({ ...newCustomer, branch: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Status</label>
                <select
                  value={newCustomer.status}
                  onChange={(e) => setNewCustomer({ ...newCustomer, status: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#F2D7C9] bg-white text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#FF8C00] focus:border-transparent"
                  required
                >
                  <option value="VIP Concierge">VIP Concierge</option>
                  <option value="Needs Escort">Needs Escort</option>
                  <option value="Review Needed">Review Needed</option>
                  <option value="Needs Resolution">Needs Resolution</option>
                </select>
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
                  {saving ? 'Adding...' : 'Add Customer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default PriorityCustomers
