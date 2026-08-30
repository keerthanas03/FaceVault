// Customers page lists visitor records with search controls.
import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout'
import Input from '../components/Input'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { X } from 'lucide-react'
import { motion } from 'framer-motion'

const columns = [
  { key: 'accountNo', label: 'Account No' },
  { key: 'name', label: 'Name' },
  { key: 'segment', label: 'Segment' },
  { key: 'lastVisit', label: 'Last Visit' },
  { key: 'status', label: 'Status' },
]

const getSegmentColor = (segment) => {
  const colors = {
    'VIP': 'text-amber-600 bg-amber-50 ring-amber-500/10',
    'HNW': 'text-emerald-600 bg-emerald-50 ring-emerald-500/10',
    'Regular': 'text-slate-600 bg-slate-50 ring-slate-500/10',
    'Irritated': 'text-rose-600 bg-rose-50 ring-rose-500/10',
  }
  return colors[segment] || 'text-slate-600 bg-slate-50 ring-slate-500/10'
}

const getStatusColor = (status) => {
  const colors = {
    'In Branch': 'text-green-600 bg-green-50 ring-green-500/10',
    'Follow-up': 'text-amber-600 bg-amber-50 ring-amber-500/10',
    'Closed': 'text-slate-500 bg-slate-50 ring-slate-500/10',
    'Escalated': 'text-rose-600 bg-rose-50 ring-rose-500/10',
  }
  return colors[status] || 'text-slate-500 bg-slate-50 ring-slate-500/10'
}

const Customers = () => {
  const [rows, setRows] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchParams] = useSearchParams()
  const filterParam = searchParams.get('filter')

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

  const filteredRows = rows.filter(row => {
    const matchesFilter = filterParam ? row.segment === filterParam : true
    const matchesSearch = row.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.accountNo.includes(searchQuery) ||
      row.segment.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  useEffect(() => {
    fetchCustomers()
  }, [user?.branch])

  const fetchCustomers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/customers', {
        params: {
          branch: user?.branch || undefined,
        },
        headers: { Authorization: `Bearer ${user?.accessToken}` }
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

  // Fetch employees for HNW assignment
  const [employees, setEmployees] = useState([])
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/auth/employees', {
          headers: { Authorization: `Bearer ${user?.accessToken}` }
        })
        if (res.data.success) setEmployees(res.data.employees)
      } catch (err) {
        console.error("Failed to fetch employees", err)
      }
    }
    if (showModal) fetchEmployees()
  }, [showModal, user])

  const handleAddCustomer = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const customerData = {
        ...newCustomer,
        branch: user?.branch || newCustomer.branch,
        last_visit: 'Today',
        assigned_employee_id: newCustomer.segment === 'HNW' ? newCustomer.assignedEmployee : null
      }

      const response = await axios.post('http://localhost:5000/api/customers', customerData, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })

      if (response.data?.success) {
        await fetchCustomers()
        setShowModal(false)
        setNewCustomer({
          account_no: '',
          name: '',
          segment: 'Regular',
          status: 'In Branch',
          branch: '',
          assignedEmployee: ''
        })
      }
    } catch (error) {
      console.error('Failed to add customer:', error)
      alert(error.response?.data?.message || 'Failed to add customer. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout title="Customer Directory" subtitle="Manage and monitor customer service journeys">
      <div className="space-y-8">
        {/* Stats Summary - keep existing */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg shadow-orange-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-1">Total Visits</p>
              <p className="text-3xl font-black tracking-tight">{totalCustomers}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-1">VIP Priority</p>
              <p className="text-3xl font-black tracking-tight">{vipToday}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-rose-400 to-rose-600 shadow-lg shadow-rose-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-1">Pending Follow-up</p>
              <p className="text-3xl font-black tracking-tight">{followUps}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-red-500 to-red-700 shadow-lg shadow-red-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-1">High Fragility</p>
              <p className="text-3xl font-black tracking-tight">{escalated}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
          </div>
        </section>

        {/* Search & Actions */}
        <section className="premium-card p-6">
          <div className="flex flex-col md:flex-row gap-4 items-end justify-between">
            <div className="flex-1 w-full max-w-xl">
              <Input
                label="Quick Search"
                placeholder="Search by name, account number or segment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              {filterParam && (
                <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 rounded-lg border border-amber-200 text-amber-700 text-sm font-bold">
                  <span>Filtered by: {filterParam}</span>
                  <button onClick={() => navigate('/customers')} className="hover:text-amber-900"><X className="w-4 h-4" /></button>
                </div>
              )}
              <Button variant="secondary" className="flex-1 md:flex-none py-2.5">Advance Filter</Button>
              <Button variant="primary" className="flex-1 md:flex-none py-2.5" onClick={() => setShowModal(true)}>+ New Entry</Button>
            </div>
          </div>
        </section>

        {/* Data Table */}
        <section className="premium-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
            <h3 className="font-bold text-slate-900">Recent Arrivals</h3>
            <div className="flex gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Sync</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  {columns.map((column) => (
                    <th key={column.key} className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium">No customer records found matching your criteria.</td>
                  </tr>
                ) : (
                  filteredRows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => navigate(`/customer-details/${row.id}`)}
                      className="hover:bg-orange-50/20 transition-all duration-200 cursor-pointer group"
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-bold text-slate-400 group-hover:text-orange-600 transition-colors uppercase tracking-tighter">#{row.accountNo}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[13px] font-bold text-slate-600 uppercase">
                            {row.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors">{row.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold ring-1 ring-inset ${getSegmentColor(row.segment)}`}>
                          {row.segment}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-slate-600">{row.lastVisit}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold ring-1 ring-inset ${getStatusColor(row.status)}`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Modern Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Add New Entry</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="p-8 space-y-6">
              <div className="grid gap-6">
                <Input
                  label="Account Number"
                  placeholder="EX: 100045"
                  value={newCustomer.account_no}
                  onChange={(e) => setNewCustomer({ ...newCustomer, account_no: e.target.value })}
                  required
                />
                <Input
                  label="Full Name"
                  placeholder="Enter customer name"
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  required
                />
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-slate-700 uppercase tracking-wide ml-1">Segment Tier</label>
                  <select
                    value={newCustomer.segment}
                    onChange={(e) => setNewCustomer({ ...newCustomer, segment: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all duration-200"
                  >
                    <option value="Regular">Regular Banking</option>
                    <option value="VIP">VIP Signature</option>
                    <option value="HNW">HNW Private</option>
                    <option value="Irritated">Fragile / Escalated</option>
                  </select>
                </div>

                {newCustomer.segment === 'HNW' && (
                  <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                    <label className="text-[13px] font-bold text-emerald-700 uppercase tracking-wide ml-1">Assigned Relationship Manager</label>
                    <select
                      value={newCustomer.assignedEmployee || ''}
                      onChange={(e) => setNewCustomer({ ...newCustomer, assignedEmployee: e.target.value })}
                      required={newCustomer.segment === 'HNW'}
                      className="w-full rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all duration-200"
                    >
                      <option value="">Select an Employee...</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.full_name || emp.name || emp.email}</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-emerald-600 font-medium px-1">Dedicated agent assignment required for HNW profile.</p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)} className="flex-1 py-3">Cancel</Button>
                <Button type="submit" variant="primary" disabled={saving} className="flex-1 py-3">
                  {saving ? 'Processing...' : 'Confirm Entry'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </Layout>
  )
}

export default Customers
