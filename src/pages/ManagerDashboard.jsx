// ManagerDashboard showcases high-level KPIs for regional leads.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import { X } from 'lucide-react'

const getStatusColor = (status) => {
  const colors = {
    'excellent': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
    'good': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    'warning': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
    'critical': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
  }
  return colors[status] || colors.good
}

const ManagerDashboard = () => {
  const [data, setData] = useState({ kpis: [], branches: [] })
  const [showInsights, setShowInsights] = useState(false)
  const [insights, setInsights] = useState([])
  const [generatingInsights, setGeneratingInsights] = useState(false)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/manager-dashboard')
      if (response.data?.success) {
        setData(response.data.data)
      }
    } catch (_) {
      // keep empty state on error
    }
  }

  const handleExportReport = () => {
    if (data.kpis.length === 0 && data.branches.length === 0) {
      alert('No data to export')
      return
    }

    // Create comprehensive report
    const report = {
      generated_at: new Date().toISOString(),
      kpis: data.kpis,
      branches: data.branches,
      summary: {
        total_branches: data.branches.length,
        excellent_branches: data.branches.filter(b => b.status === 'excellent').length,
        warning_branches: data.branches.filter(b => b.status === 'warning').length,
        critical_branches: data.branches.filter(b => b.status === 'critical').length
      }
    }

    const dataStr = JSON.stringify(report, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `manager_report_${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleGenerateInsights = () => {
    setGeneratingInsights(true)

    // Simulate AI-generated insights
    setTimeout(() => {
      const generatedInsights = [
        {
          type: 'success',
          title: 'Strong Performance',
          message: 'Chennai branch shows 15% increase in customer satisfaction compared to last quarter.',
          priority: 'high'
        },
        {
          type: 'warning',
          title: 'Attention Required',
          message: 'Coimbatore branch has 3 pending escalations that need immediate resolution.',
          priority: 'high'
        },
        {
          type: 'info',
          title: 'Optimization Opportunity',
          message: 'Peak hours analysis suggests adding 2 more staff during 2-4 PM across all branches.',
          priority: 'medium'
        },
        {
          type: 'success',
          title: 'Recognition Accuracy',
          message: 'Overall facial recognition confidence is at 94%, exceeding the 90% target.',
          priority: 'low'
        },
        {
          type: 'alert',
          title: 'SLA Compliance',
          message: 'Madurai branch SLA compliance dropped to 87%. Review pending requests queue.',
          priority: 'high'
        }
      ]

      setInsights(generatedInsights)
      setGeneratingInsights(false)
      setShowInsights(true)
    }, 1500)
  }

  const getInsightColor = (type) => {
    const colors = {
      'success': { bg: '#D1FAE5', text: '#10B981', border: '#10B981' },
      'warning': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B' },
      'alert': { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
      'info': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
    }
    return colors[type] || colors.info
  }

  return (
    <Layout title="Manager Dashboard">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Executive Overview</h2>
            <p className="text-sm text-[#5E5E5E]">High-level KPIs for FaceVault operations</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleExportReport}>Export Report</Button>
            <Button
              variant="primary"
              onClick={handleGenerateInsights}
              disabled={generatingInsights}
            >
              {generatingInsights ? 'Generating...' : 'Generate Insights'}
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {data.kpis.map((kpi, index) => {
            const gradients = [
              'from-blue-500 to-cyan-400',
              'from-violet-500 to-fuchsia-500',
              'from-emerald-500 to-teal-400'
            ]
            const shadows = [
              'shadow-blue-200',
              'shadow-violet-200',
              'shadow-emerald-200'
            ]
            const icons = [
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18"></path><path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"></path></svg>,
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            ]

            return (
              <div key={kpi.title} className={`rounded-2xl p-6 bg-gradient-to-br ${gradients[index % 3]} shadow-lg ${shadows[index % 3]} text-white relative overflow-hidden group`}>
                <div className="relative z-10">
                  <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">{kpi.title}</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black tracking-tight">{kpi.value}</span>
                    <span className="text-sm font-bold bg-white/20 px-2 py-0.5 rounded-full">{kpi.trend}</span>
                  </div>
                  <p className="text-xs text-white/80 mt-2 font-medium">{kpi.detail}</p>
                </div>
                <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
                  {icons[index % 3]}
                </div>
              </div>
            )
          })}
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-indigo-100 bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
              </div>
              <div>
                <h3 className="font-bold text-lg">Branch Performance</h3>
                <p className="text-xs text-indigo-100 opacity-90">Comparative metrics across locations</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-4">
              {data.branches.map((branch) => {
                const statusColors = getStatusColor(branch.status)
                return (
                  <div key={branch.name} className="flex items-center justify-between p-4 rounded-lg bg-[#F3F4F6] hover:bg-[#E5E7EB] transition-colors duration-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/20 flex items-center justify-center">
                        <span className="text-sm font-bold text-[#8B5CF6]">{branch.name[0]}</span>
                      </div>
                      <div>
                        <p className="font-bold text-[#1A1A1A]">{branch.name}</p>
                        <p className="text-xs text-[#5E5E5E]">{branch.metric}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-[#1A1A1A]">{branch.performance}</p>
                      <span
                        className="inline-flex px-2 py-1 text-xs font-semibold rounded-full border"
                        style={{
                          backgroundColor: statusColors.bg,
                          color: statusColors.text,
                          borderColor: statusColors.border
                        }}
                      >
                        {branch.status}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Insights Modal */}
      {showInsights && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9] sticky top-0 bg-white">
              <div>
                <h3 className="text-lg font-bold text-[#1A1A1A]">AI-Generated Insights</h3>
                <p className="text-xs text-[#5E5E5E]">Actionable recommendations based on current data</p>
              </div>
              <button
                onClick={() => setShowInsights(false)}
                className="text-[#5E5E5E] hover:text-[#1A1A1A] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {insights.map((insight, index) => {
                const colors = getInsightColor(insight.type)
                return (
                  <div
                    key={index}
                    className="p-4 rounded-lg border"
                    style={{
                      backgroundColor: `${colors.bg}40`,
                      borderColor: colors.border
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${colors.text}20` }}
                      >
                        <div
                          className="w-5 h-5 rounded-full"
                          style={{ backgroundColor: colors.text }}
                        ></div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-[#1A1A1A]">{insight.title}</h4>
                          <span
                            className="px-2 py-1 text-xs font-semibold rounded-full"
                            style={{
                              backgroundColor: colors.bg,
                              color: colors.text
                            }}
                          >
                            {insight.priority} priority
                          </span>
                        </div>
                        <p className="text-sm text-[#5E5E5E]">{insight.message}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="px-6 py-4 border-t border-[#F2D7C9] bg-[#F3F4F6]">
              <Button
                variant="primary"
                onClick={() => setShowInsights(false)}
                className="w-full"
              >
                Close Insights
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default ManagerDashboard
