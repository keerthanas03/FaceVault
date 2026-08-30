// PendingIssues presents backlog items with owner and timestamp context.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

const columns = [
  { key: 'id', label: 'Issue ID' },
  { key: 'title', label: 'Title' },
  { key: 'owner', label: 'Owner' },
  { key: 'status', label: 'Status' },
  { key: 'updated', label: 'Last Updated' },
]

// Data will now come from backend API

const getStatusColor = (status) => {
  const colors = {
    'Investigating': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'Follow-up': { bg: '#FED7AA', text: '#F97316', border: '#F97316' },
    'Pending': { bg: '#E5E7EB', text: '#6B7280', border: '#6B7280' },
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

const PendingIssues = () => {
  const [rows, setRows] = useState([])
  const { user } = useAuth()

  const criticalCount = rows.filter((r) => r.priority === 'critical').length
  const highCount = rows.filter((r) => r.priority === 'high').length
  const mediumCount = rows.filter((r) => r.priority === 'medium').length
  const totalCount = rows.length

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/pending-issues', {
          params: {
            branch: user?.branch || undefined,
          },
        })
        if (response.data?.success && Array.isArray(response.data.issues)) {
          setRows(response.data.issues)
        }
      } catch (_) {
        // keep empty state on error
      }
    }

    fetchIssues()
  }, [])

  return (
    <Layout title="Pending Issues">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Issue Backlog</h2>
            <p className="text-sm text-[#5E5E5E]">Auto-sorted by urgency and priority</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary">Export Snapshot</Button>
            <Button variant="primary">Create Issue</Button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F2D7C9] bg-[#FFF7ED]/30">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1A1A1A]">Active Issues</h3>
              <span className="text-xs text-[#5E5E5E]">Auto-refresh every 5 min</span>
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
                        <p className="font-medium text-[#1A1A1A]">{row.title}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-[#6366F1]/20 flex items-center justify-center mr-3">
                            <span className="text-xs font-bold text-[#6366F1]">
                              {row.owner.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <span className="text-[#1A1A1A]">{row.owner}</span>
                        </div>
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-rose-500 to-red-600 shadow-lg shadow-rose-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-2">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80">Critical</p>
                <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
              </div>
              <p className="text-3xl font-black tracking-tight">{criticalCount}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-orange-400 to-amber-500 shadow-lg shadow-orange-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">High Priority</p>
              <p className="text-3xl font-black tracking-tight">{highCount}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-indigo-400 to-blue-500 shadow-lg shadow-indigo-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Medium Priority</p>
              <p className="text-3xl font-black tracking-tight">{mediumCount}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-slate-700 to-slate-900 shadow-lg shadow-slate-300 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Total Backlog</p>
              <p className="text-3xl font-black tracking-tight">{totalCount}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default PendingIssues
