// Customers page lists visitor records with search controls.
import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { X } from 'lucide-react'

const columns = [
  { key: 'accountNo', label: 'Account No' },
  { key: 'name', label: 'Name' },
  { key: 'segment', label: 'Segment' },
  { key: 'lastVisit', label: 'Last Visit' },
  { key: 'status', label: 'Status' },
]

const getSegmentColor = (segment) => {
  const colors = {
    'VIP': { bg: '#F3E8FF', text: '#8B5CF6', border: '#8B5CF6' },
    'HNW': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'Regular': { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' },
    'Irritated': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
  }
  return colors[segment] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const getStatusColor = (status) => {
  const colors = {
    'In Branch': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'Follow-up': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
    'Closed': { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' },
    'Escalated': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
  }
  return colors[status] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const Customers = () => {
  const [rows, setRows] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newCustomer, setNewCustomer] = useState({
    account_no: '',
    name: '',
    segment: 'Regular',
    status: 'In Branch',
    branch: ''
  })
  const { user } = useAuth()
  const navigate = useNavigate()

  const totalCustomers = rows.length
  const vipToday = rows.filter((r) => r.segment === 'VIP').length
  const followUps = rows.filter((r) => r.status === 'Follow-up').length
  const escalated = rows.filter((r) => r.status === 'Escalated').length

  useEffect(() => {
    fetchCustomers()
  }, [user?.branch])

  const fetchCustomers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/customers', {
        params: {
          branch: user?.branch || undefined,
        },
      })

      if (response.data?.success && Array.isArray(response.data.customers)) {
        const mapped = response.data.customers.map((c) => ({
          id: c.id,
          accountNo: c.account_no,
          name: c.name,
          segment: c.segment,
          lastVisit: c.last_visit,
          status: c.status,
        }))
        setRows(mapped)
      }
    } catch (_) {
      // keep empty state on error
    }
  }

  const handleAddCustomer = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const customerData = {
        ...newCustomer,
        branch: user?.branch || newCustomer.branch,
        last_visit: 'Today'
      }

      const response = await axios.post('http://localhost:5000/api/customers', customerData)

      if (response.data?.success) {
        // Refresh the list
        await fetchCustomers()
        // Close modal and reset form
        setShowModal(false)
        setNewCustomer({
          account_no: '',
          name: '',
          segment: 'Regular',
          status: 'In Branch',
          branch: ''
        })
      }
    } catch (error) {
      console.error('Failed to add customer:', error)
      alert('Failed to add customer. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout title="Customer Directory">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Visitor Records</h2>
            <p className="text-sm text-[#5E5E5E]">Search and review customer journeys</p>
          </div>
          <Button variant="primary" onClick={() => setShowModal(true)}>Add New Customer</Button>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-6">
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex-1 min-w-[300px]">
              <Input label="Search Customers" placeholder="Name or ID" />
            </div>
            <div className="flex gap-2 items-end">
              <Button variant="secondary">Filter</Button>
              <Button variant="primary">Search</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 rounded-lg bg-[#F3E8FF]/30 border border-[#F3E8FF]/50">
              <p className="text-2xl font-bold text-[#8B5CF6]">{totalCustomers}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Total Customers</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#D1FAE5]/30 border border-[#D1FAE5]/50">
              <p className="text-2xl font-bold text-[#10B981]">{vipToday}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">VIP Today</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#FEF3C7]/30 border border-[#FEF3C7]/50">
              <p className="text-2xl font-bold text-[#F59E0B]">{followUps}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Follow-ups</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#FEE2E2]/30 border border-[#FEE2E2]/50">
              <p className="text-2xl font-bold text-[#DC2626]">{escalated}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Escalated</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F2D7C9] bg-[#FFF7ED]/30">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1A1A1A]">Customer List</h3>
              <span className="text-xs text-[#5E5E5E]">Live sync enabled</span>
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
                    <tr
                      key={row.id}
                      onClick={() => navigate(`/customer-details/${row.id}`)}
                      className="hover:bg-[#FFF7ED]/50 transition-colors duration-200 cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-[#4B5563]">{row.accountNo}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-[#3B82F6]/20 flex items-center justify-center mr-3">
                            <span className="text-sm font-bold text-[#3B82F6]">
                              {row.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <span className="font-medium text-[#1A1A1A]">{row.name}</span>
                        </div>
                      </td>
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
                      <td className="px-6 py-4 text-[#1A1A1A]">{row.lastVisit}</td>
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

      {/* Add Customer Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9]">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Add New Customer</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#5E5E5E] hover:text-[#1A1A1A] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
              <Input
                label="Account Number"
                placeholder="Enter account number"
                value={newCustomer.account_no}
                onChange={(e) => setNewCustomer({ ...newCustomer, account_no: e.target.value })}
                required
              />

              <Input
                label="Customer Name"
                placeholder="Enter customer name"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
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
                  <option value="Regular">Regular</option>
                  <option value="VIP">VIP</option>
                  <option value="HNW">HNW (High Net Worth)</option>
                  <option value="Irritated">Irritated</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Status</label>
                <select
                  value={newCustomer.status}
                  onChange={(e) => setNewCustomer({ ...newCustomer, status: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#F2D7C9] bg-white text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#FF8C00] focus:border-transparent"
                  required
                >
                  <option value="In Branch">In Branch</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="Closed">Closed</option>
                  <option value="Escalated">Escalated</option>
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

export default Customers
