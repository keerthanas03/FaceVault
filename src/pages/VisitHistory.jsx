// VisitHistory offers scrollable logs of historical recognition events.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

const columns = [
  { key: 'customer', label: 'Customer' },
  { key: 'time', label: 'Visit Time' },
  { key: 'outcome', label: 'Outcome Status' },
  { key: 'confidence', label: 'Recognized Confidence' },
]

const getOutcomeColor = (outcome) => {
  const colors = {
    'Cleared': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'Pending': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
  }
  return colors[outcome] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const getConfidenceColor = (confidence) => {
  const value = parseInt(confidence)
  if (value >= 95) return { bg: '#D1FAE5', text: '#10B981', border: '#10B981' }
  if (value >= 90) return { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' }
  return { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' }
}

const getBranchColor = (branch) => {
  const colors = {
    'Chennai': { bg: '#F3E8FF', text: '#8B5CF6', border: '#8B5CF6' },
    'Coimbatore': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'Madurai': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'Tiruchirappalli': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
  }
  return colors[branch] || { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' }
}

const VisitHistory = () => {
  const [visits, setVisits] = useState([])
  const [branchFilter, setBranchFilter] = useState('All Branches')
  const [outcomeFilter, setOutcomeFilter] = useState('All Outcomes')
  const { user } = useAuth()

  useEffect(() => {
    fetchVisits()
  }, [user?.branch])

  const fetchVisits = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/visit-history', {
        params: {
          branch: user?.branch || undefined,
        },
      })

      if (response.data?.success && Array.isArray(response.data.visits)) {
        setVisits(response.data.visits)
      }
    } catch (_) {
      // keep empty state on error
    }
  }

  const handleRefresh = () => {
    fetchVisits()
  }

  const handleExportCSV = () => {
    if (visits.length === 0) {
      alert('No data to export')
      return
    }

    // Create CSV content
    const headers = ['Customer Name', 'Branch', 'Visit Time', 'Outcome Status', 'Confidence']
    const csvRows = [
      headers.join(','),
      ...visits.map(visit => [
        visit.customer_name,
        visit.branch,
        visit.visit_time,
        visit.outcome_status,
        visit.confidence
      ].join(','))
    ]

    const csvContent = csvRows.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `visit_history_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  // Filter visits based on selected filters
  const filteredVisits = visits.filter(visit => {
    const branchMatch = branchFilter === 'All Branches' || visit.branch === branchFilter
    const outcomeMatch = outcomeFilter === 'All Outcomes' || visit.outcome_status === outcomeFilter
    return branchMatch && outcomeMatch
  })

  // Calculate statistics
  const totalVisits = filteredVisits.length
  const avgConfidence = filteredVisits.length > 0
    ? Math.round(filteredVisits.reduce((sum, v) => sum + parseInt(v.confidence), 0) / filteredVisits.length)
    : 94
  const uniqueBranches = new Set(filteredVisits.map(v => v.branch)).size
  const pendingCount = filteredVisits.filter(v => v.outcome_status === 'Pending').length

  return (
    <Layout title="Visit History">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Recognition Logs</h2>
            <p className="text-sm text-[#5E5E5E]">Historical visitor recognition events</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleExportCSV}>Export CSV</Button>
            <Button variant="primary" onClick={handleRefresh}>Refresh Feed</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Total Visits</p>
              <p className="text-3xl font-black tracking-tight">{totalVisits}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Avg Confidence</p>
              <p className="text-3xl font-black tracking-tight">{avgConfidence}%</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Active Branches</p>
              <p className="text-3xl font-black tracking-tight">{uniqueBranches}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18"></path><path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-2">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80">Pending</p>
                <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
              </div>
              <p className="text-3xl font-black tracking-tight">{pendingCount}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F2D7C9] bg-[#FFF7ED]/30">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1A1A1A]">Historical Log</h3>
              <span className="text-xs text-[#5E5E5E]">Streaming feed</span>
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            <table className="w-full">
              <thead className="sticky top-0 bg-white">
                <tr className="bg-[#FFF1DF]">
                  {columns.map((column) => (
                    <th key={column.key} className="px-6 py-4 text-left text-xs font-bold text-[#1A1A1A] uppercase tracking-wider">
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2D7C9]">
                {filteredVisits.map((visit) => {
                  const outcomeColors = getOutcomeColor(visit.outcome_status)
                  const confidenceColors = getConfidenceColor(visit.confidence)
                  const branchColors = getBranchColor(visit.branch)

                  return (
                    <tr key={visit.id} className="hover:bg-[#FFF7ED]/50 transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-[#3B82F6]/20 flex items-center justify-center mr-3">
                            <span className="text-sm font-bold text-[#3B82F6]">
                              {visit.customer_name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-[#1A1A1A]">{visit.customer_name}</span>
                            <div className="mt-1">
                              <span
                                className="inline-flex px-2 py-1 text-xs font-semibold rounded-full border"
                                style={{
                                  backgroundColor: branchColors.bg,
                                  color: branchColors.text,
                                  borderColor: branchColors.border
                                }}
                              >
                                {visit.branch}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#1A1A1A]">{visit.visit_time}</td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border"
                          style={{
                            backgroundColor: outcomeColors.bg,
                            color: outcomeColors.text,
                            borderColor: outcomeColors.border
                          }}
                        >
                          {visit.outcome_status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex px-3 py-1 text-xs font-semibold rounded-full border"
                            style={{
                              backgroundColor: confidenceColors.bg,
                              color: confidenceColors.text,
                              borderColor: confidenceColors.border
                            }}
                          >
                            {visit.confidence}
                          </span>
                          <div className="flex-1 max-w-[60px] h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: visit.confidence,
                                backgroundColor: confidenceColors.text
                              }}
                            ></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#1A1A1A]">Quick Filters</h3>
            <span className="text-xs text-[#5E5E5E]">Filter by branch or outcome</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Branch</label>
              <select
                className="w-full rounded-xl border border-[#F2D7C9] p-3 text-sm text-[#1A1A1A] bg-white focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
              >
                <option>All Branches</option>
                <option>Chennai</option>
                <option>Coimbatore</option>
                <option>Madurai</option>
                <option>Tiruchirappalli</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Outcome</label>
              <select
                className="w-full rounded-xl border border-[#F2D7C9] p-3 text-sm text-[#1A1A1A] bg-white focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]"
                value={outcomeFilter}
                onChange={(e) => setOutcomeFilter(e.target.value)}
              >
                <option>All Outcomes</option>
                <option>Cleared</option>
                <option>Pending</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default VisitHistory
