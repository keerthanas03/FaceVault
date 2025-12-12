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
        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Critical</p>
              <p className="text-2xl font-bold text-[#DC2626]">{criticalCount}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#FEE2E2] flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-[#DC2626]"></div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">High</p>
              <p className="text-2xl font-bold text-[#F59E0B]">{highCount}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#FEF3C7] flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-[#F59E0B]"></div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Medium</p>
              <p className="text-2xl font-bold text-[#6366F1]">{mediumCount}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#E0E7FF] flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-[#6366F1]"></div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Total</p>
              <p className="text-2xl font-bold text-[#1A1A1A]">{totalCount}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-[#6B7280]"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Layout>
)}

export default PendingIssues
