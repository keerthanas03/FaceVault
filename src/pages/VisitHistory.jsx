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
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#10B981]">{totalVisits}</p>
                <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Total Visits</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#D1FAE5] flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-[#10B981]"></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#3B82F6]">{avgConfidence}%</p>
                <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Avg Confidence</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#DBEAFE] flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-[#3B82F6]"></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#8B5CF6]">{uniqueBranches}</p>
                <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Active Branches</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#F3E8FF] flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-[#8B5CF6]"></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-[#F59E0B]">{pendingCount}</p>
                <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Pending</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#FEF3C7] flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-[#F59E0B] animate-pulse"></div>
              </div>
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
