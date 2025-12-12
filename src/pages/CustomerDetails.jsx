// CustomerDetails page shows profile summary and visit history placeholders.
import { useEffect, useState } from 'react'
import axios from 'axios'
import { useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import Button from '../components/Button'
import Input from '../components/Input'
import { X } from 'lucide-react'

const visits = [
  { date: '05 Dec, 13:10', purpose: 'Loan enquiry', outcome: 'Pending', branch: 'Chennai', duration: '25m' },
  { date: '28 Nov, 15:42', purpose: 'Portfolio review', outcome: 'Completed', branch: 'Chennai', duration: '45m' },
  { date: '22 Nov, 10:03', purpose: 'Complaint', outcome: 'Escalated', branch: 'Coimbatore', duration: '1h 15m' },
]

const customerMetrics = [
  { label: 'Total Visits', value: '47', trend: '+12%', color: '#3B82F6' },
  { label: 'Avg Visit Duration', value: '38m', trend: '+5m', color: '#8B5CF6' },
  { label: 'Satisfaction Score', value: '4.8/5', trend: '+0.3', color: '#10B981' },
]

const getOutcomeColor = (outcome) => {
  const colors = {
    'Pending': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
    'Completed': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'Escalated': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
  }
  return colors[outcome] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const CustomerDetails = () => {
  const [customer, setCustomer] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [showNoteModal, setShowNoteModal] = useState(false)
  const [newNote, setNewNote] = useState({
    title: '',
    description: '',
    category: 'General'
  })
  const { id } = useParams()

  useEffect(() => {
    if (!id) {
      setNotFound(true)
      return
    }
    const fetchCustomer = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/customers/${id}`)

        if (response.data?.success) {
          setCustomer(response.data.customer)
          setNotFound(false)
        } else {
          setNotFound(true)
        }
      } catch (_) {
        setNotFound(true)
      }
    }

    fetchCustomer()
  }, [id])

  const handleExportProfile = () => {
    if (!customer) return

    const profileData = {
      name: customer.name,
      account_no: customer.account_no,
      segment: customer.segment,
      status: customer.status,
      branch: customer.branch,
      last_visit: customer.last_visit,
      metrics: customerMetrics,
      visits: visits
    }

    const dataStr = JSON.stringify(profileData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${customer.name.replace(/\s+/g, '_')}_profile.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleAddNote = (e) => {
    e.preventDefault()
    // In a real app, this would save to the database
    console.log('Adding note:', newNote)
    alert(`Note added: ${newNote.title}`)
    setShowNoteModal(false)
    setNewNote({ title: '', description: '', category: 'General' })
  }

  const displayName = customer?.name || 'Keerthana'
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  const preferredBranch = customer?.branch || 'Chennai Flagship'

  return (
    <Layout title="Customer Details">
      <div className="space-y-6">
        {notFound ? (
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-8 text-center">
            <p className="text-[#5E5E5E]">Customer not found.</p>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-[#1A1A1A]">Customer Profile</h2>
                <p className="text-sm text-[#5E5E5E]">Live profile synced from recognition ID</p>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={handleExportProfile}>Export Profile</Button>
                <Button variant="primary" onClick={() => setShowNoteModal(true)}>Update Notes</Button>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#F2D7C9] bg-gradient-to-r from-[#DBEAFE]/30 to-[#E0E7FF]/30">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/20 flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-[#3B82F6]"></div>
                    </div>
                    <div>
                      <h3 className="font-bold text-[#1A1A1A]">Customer Information</h3>
                      <p className="text-xs text-[#5E5E5E]">Profile details and preferences</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="h-24 w-24 rounded-2xl bg-[#3B82F6]/20 text-[#3B82F6] flex items-center justify-center text-3xl font-bold shadow-lg">
                      {initials}
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">{displayName}</h2>
                      <div className="flex flex-wrap gap-3 mb-3">
                        <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border bg-[#F3E8FF] text-[#8B5CF6] border-[#8B5CF6]">
                          VIP Customer
                        </span>
                        <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border bg-[#D1FAE5] text-[#10B981] border-[#10B981]">
                          Premium Banking
                        </span>
                      </div>
                      <p className="text-sm text-[#5E5E5E]">Relationship Manager: <span className="font-medium text-[#1A1A1A]">Aravind</span></p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="p-4 rounded-lg bg-[#F3F4F6] border border-[#F2D7C9]">
                      <p className="text-xs text-[#5E5E5E] uppercase tracking-wider mb-1">Preferred Branch</p>
                      <p className="font-bold text-[#1A1A1A]">{preferredBranch}</p>
                      <p className="text-xs text-[#5E5E5E] mt-1">Primary location</p>
                    </div>
                    <div className="p-4 rounded-lg bg-[#F3F4F6] border border-[#F2D7C9]">
                      <p className="text-xs text-[#5E5E5E] uppercase tracking-wider mb-1">Customer Since</p>
                      <p className="font-bold text-[#1A1A1A]">2016</p>
                      <p className="text-xs text-[#5E5E5E] mt-1">8+ years</p>
                    </div>
                    <div className="p-4 rounded-lg bg-[#F3F4F6] border border-[#F2D7C9]">
                      <p className="text-xs text-[#5E5E5E] uppercase tracking-wider mb-1">Account Health</p>
                      <p className="font-bold text-[#10B981]">Excellent</p>
                      <p className="text-xs text-[#5E5E5E] mt-1">High value client</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {customerMetrics.map((metric) => (
                      <div key={metric.label} className="p-4 rounded-lg bg-white border border-[#F2D7C9]">
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">{metric.label}</p>
                          <div className="w-6 h-6 rounded-lg" style={{ backgroundColor: `${metric.color}20` }}>
                            <div className="w-full h-full flex items-center justify-center">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: metric.color }}></div>
                            </div>
                          </div>
                        </div>
                        <p className="text-xl font-bold text-[#1A1A1A]" style={{ color: metric.color }}>
                          {metric.value}
                        </p>
                        <p className="text-xs text-[#10B981] font-semibold">{metric.trend}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#F2D7C9] bg-gradient-to-r from-[#F3E8FF]/30 to-[#EDE9FE]/30">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/20 flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-[#8B5CF6]"></div>
                    </div>
                    <div>
                      <h3 className="font-bold text-[#1A1A1A]">Quick Notes</h3>
                      <p className="text-xs text-[#5E5E5E]">Customer interactions</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-[#FEF3C7]/30 border border-[#FEF3C7]/50">
                      <p className="text-sm font-medium text-[#1A1A1A] mb-1">Loan Application</p>
                      <p className="text-xs text-[#5E5E5E]">Customer interested in home loan, documents pending</p>
                      <p className="text-xs text-[#5E5E5E] mt-2">Added: 2 days ago</p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#DBEAFE]/30 border border-[#DBEAFE]/50">
                      <p className="text-sm font-medium text-[#1A1A1A] mb-1">Portfolio Review</p>
                      <p className="text-xs text-[#5E5E5E]">Quarterly review completed, investments performing well</p>
                      <p className="text-xs text-[#5E5E5E] mt-2">Added: 1 week ago</p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#FEE2E2]/30 border border-[#FEE2E2]/50">
                      <p className="text-sm font-medium text-[#1A1A1A] mb-1">Service Complaint</p>
                      <p className="text-xs text-[#5E5E5E]">Resolved with compensation, satisfaction achieved</p>
                      <p className="text-xs text-[#5E5E5E] mt-2">Added: 2 weeks ago</p>
                    </div>
                  </div>

                  <Button variant="primary" className="w-full" onClick={() => setShowNoteModal(true)}>Add New Note</Button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-[#F2D7C9] bg-gradient-to-r from-[#D1FAE5]/30 to-[#A7F3D0]/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#10B981]/20 flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-[#10B981]"></div>
                    </div>
                    <div>
                      <h3 className="font-bold text-[#1A1A1A]">Visit History</h3>
                      <p className="text-xs text-[#5E5E5E]">Recent branch interactions</p>
                    </div>
                  </div>
                  <Button variant="ghost" className="text-[#10B981]">View Full Timeline</Button>
                </div>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  {visits.map((visit, index) => {
                    const outcomeColors = getOutcomeColor(visit.outcome)

                    return (
                      <div key={visit.date} className="flex flex-wrap items-center gap-4 p-4 rounded-lg bg-[#F3F4F6] hover:bg-[#E5E7EB] transition-colors duration-200">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[#10B981]/20 flex items-center justify-center">
                            <span className="text-sm font-bold text-[#10B981]">{index + 1}</span>
                          </div>
                          <div>
                            <p className="font-bold text-[#1A1A1A]">{visit.date}</p>
                            <p className="text-xs text-[#5E5E5E]">{visit.branch} • {visit.duration}</p>
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-[#1A1A1A]">{visit.purpose}</p>
                        </div>
                        <span
                          className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border"
                          style={{
                            backgroundColor: outcomeColors.bg,
                            color: outcomeColors.text,
                            borderColor: outcomeColors.border
                          }}
                        >
                          {visit.outcome}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add/Update Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9]">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Add Customer Note</h3>
              <button
                onClick={() => setShowNoteModal(false)}
                className="text-[#5E5E5E] hover:text-[#1A1A1A] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddNote} className="p-6 space-y-4">
              <Input
                label="Note Title"
                placeholder="Enter note title"
                value={newNote.title}
                onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                required
              />

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Category</label>
                <select
                  value={newNote.category}
                  onChange={(e) => setNewNote({ ...newNote, category: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#F2D7C9] bg-white text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#FF8C00] focus:border-transparent"
                  required
                >
                  <option value="General">General</option>
                  <option value="Loan">Loan Application</option>
                  <option value="Portfolio">Portfolio Review</option>
                  <option value="Complaint">Service Complaint</option>
                  <option value="Follow-up">Follow-up</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Description</label>
                <textarea
                  className="w-full rounded-xl border border-[#F2D7C9] p-3 text-sm text-[#1A1A1A] bg-white focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/20 focus:border-[#FF8C00]"
                  rows={4}
                  placeholder="Add note details..."
                  value={newNote.description}
                  onChange={(e) => setNewNote({ ...newNote, description: e.target.value })}
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowNoteModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                >
                  Add Note
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default CustomerDetails
