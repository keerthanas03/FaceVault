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
    'VIP': { bg: '#FFF7ED', text: '#EA580C', border: '#FFEDD5' },
    'Elderly': { bg: '#FEF3C7', text: '#D97706', border: '#FEF3C7' },
    'HNW': { bg: '#ECFDF5', text: '#059669', border: '#D1FAE5' },
    'Irritated': { bg: '#FFF1F2', text: '#E11D48', border: '#FFE4E6' },
  }
  return colors[segment] || { bg: '#F3F4F6', text: '#6B7280', border: '#6B7280' }
}

const getStatusColor = (status) => {
  const colors = {
    'VIP Concierge': { bg: '#FFF7ED', text: '#EA580C', border: '#FFEDD5' },
    'Needs Escort': { bg: '#FEF3C7', text: '#D97706', border: '#FEF3C7' },
    'Review Needed': { bg: '#ECFDF5', text: '#059669', border: '#D1FAE5' },
    'Needs Resolution': { bg: '#FFF1F2', text: '#E11D48', border: '#FFE4E6' },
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

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Total Priority</p>
              <p className="text-3xl font-black tracking-tight">{rows.length}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-400 to-yellow-600 shadow-lg shadow-amber-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">VIP & HNW</p>
              <p className="text-3xl font-black tracking-tight">{rows.filter(r => r.segment === 'VIP' || r.segment === 'HNW').length}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-rose-500 to-pink-600 shadow-lg shadow-rose-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-2">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80">Attention Needed</p>
                <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
              </div>
              <p className="text-3xl font-black tracking-tight">{rows.filter(r => r.segment === 'Irritated' || r.status === 'Needs Resolution').length}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-blue-400 to-cyan-500 shadow-lg shadow-blue-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Assisted Services</p>
              <p className="text-3xl font-black tracking-tight">{rows.filter(r => r.status === 'Needs Escort' || r.status === 'VIP Concierge').length}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
            </div>
          </div>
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
                <tr className="bg-orange-50/50">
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
                          <div className="h-10 w-10 rounded-xl bg-orange-600 shadow-lg shadow-orange-100 flex items-center justify-center mr-3">
                            <span className="text-sm font-bold text-white uppercase">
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
