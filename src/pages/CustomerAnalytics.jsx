// CustomerAnalytics page presents placeholder charts for visitor trends.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { X } from 'lucide-react'

const CustomerAnalytics = ({ embedded = false }) => {
  const [showInsights, setShowInsights] = useState(false)
  const [insights, setInsights] = useState([])
  const [generatingInsights, setGeneratingInsights] = useState(false)

  const analyticsCards = [
    {
      title: 'Visitor Traffic',
      description: 'Daily footfall analysis',
      color: '#3B82F6',
      icon: '📊',
      data: '2,840',
      bgGradient: 'from-blue-50 to-indigo-50'
    },
    {
      title: 'Wait Time Analysis',
      description: 'Average service duration',
      color: '#8B5CF6',
      icon: '⏱️',
      data: '12m 45s',
      bgGradient: 'from-purple-50 to-violet-50'
    },
    {
      title: 'Customer Satisfaction',
      description: 'Sentiment score overview',
      color: '#10B981',
      icon: '😊',
      data: '94.2%',
      bgGradient: 'from-emerald-50 to-teal-50'
    },
    {
      title: 'Peak Hours',
      description: 'High activity periods',
      color: '#F59E0B',
      icon: '🔥',
      data: '11AM - 2PM',
      bgGradient: 'from-amber-50 to-orange-50'
    }
  ]

  const summary = {
    totalVisitors: 12540,
    satisfactionRate: 94,
    avgWaitTime: '12:45',
    vipToday: 28
  }

  const handleExportReport = () => {
    const reportData = {
      timestamp: new Date().toISOString(),
      summary,
      metrics: analyticsCards.map(c => ({ title: c.title, value: c.data }))
    }
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `analytics_report_${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleGenerateInsights = () => {
    setGeneratingInsights(true)
    setTimeout(() => {
      setInsights([
        {
          type: 'success',
          title: 'Traffic Growth',
          message: 'Visitor numbers are up 12% compared to last week, primarily in the morning sessions.'
        },
        {
          type: 'info',
          title: 'Staffing Tip',
          message: 'Consider increasing staff count between 11:00 AM and 1:30 PM to reduce wait times.'
        },
        {
          type: 'warning',
          title: 'Data Inconsistency',
          message: 'Minor discrepancy detected in evening satisfaction scores. Review feedback forms.'
        }
      ])
      setGeneratingInsights(false)
      setShowInsights(true)
    }, 1500)
  }

  const getInsightColor = (type) => {
    switch (type) {
      case 'success': return { bg: '#D1FAE5', border: '#10B981', text: '#059669' }
      case 'warning': return { bg: '#FEF3C7', border: '#D97706', text: '#B45309' }
      case 'info': return { bg: '#DBEAFE', border: '#2563EB', text: '#1D4ED8' }
      default: return { bg: '#F3F4F6', border: '#9CA3AF', text: '#4B5563' }
    }
  }

  const content = (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Behavioral & Traffic Insights</h2>
            <p className="text-sm text-[#5E5E5E]">Real-time analytics and performance metrics</p>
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

        <div className="grid gap-6 lg:grid-cols-2">
          {analyticsCards.map((card, index) => (
            <div key={index} className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-[#F2D7C9] bg-gradient-to-r opacity-10" style={{ background: `linear-gradient(to right, ${card.color}20, ${card.color}10)` }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-2xl" style={{ backgroundColor: `${card.color}20` }}>
                      {card.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-[#1A1A1A]">{card.title}</h3>
                      <p className="text-xs text-[#5E5E5E]">{card.description}</p>
                    </div>
                  </div>
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: card.color }}></div>
                </div>
              </div>

              <div className={`h-64 bg-gradient-to-br ${card.bgGradient} flex items-center justify-center relative overflow-hidden`}>
                <div className="absolute inset-0 opacity-5">
                  <div className="grid grid-cols-8 grid-rows-8 h-full">
                    {Array.from({ length: 64 }).map((_, i) => (
                      <div key={i} className="border border-gray-300"></div>
                    ))}
                  </div>
                </div>

                <div className="relative text-center z-10">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg">
                    <div className="w-8 h-8 rounded-full" style={{ backgroundColor: card.color }}></div>
                  </div>
                  <p className="font-bold text-[#1A1A1A] mb-2">Analytics Dashboard</p>
                  <p className="text-sm text-[#5E5E5E] mb-4">Interactive chart visualization</p>
                  <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-white/50 shadow-sm">
                    <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: card.color }}></div>
                    <span className="text-sm font-medium text-[#1A1A1A]">{card.data}</span>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-[#F2D7C9]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Today</p>
                      <p className="text-lg font-bold" style={{ color: card.color }}>+12%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Week</p>
                      <p className="text-lg font-bold" style={{ color: card.color }}>+8%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Month</p>
                      <p className="text-lg font-bold" style={{ color: card.color }}>+24%</p>
                    </div>
                  </div>
                  <Button variant="ghost" className="text-xs" style={{ color: card.color }}>
                    View Details →
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-[#1A1A1A] text-lg">Summary Insights</h3>
          <span className="text-xs text-[#5E5E5E]">Updated 5 mins ago</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Total Visitors</p>
              <p className="text-3xl font-black tracking-tight">{summary.totalVisitors.toLocaleString()}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Satisfaction Rate</p>
              <p className="text-3xl font-black tracking-tight">{summary.satisfactionRate}%</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-emerald-500 to-teal-400 shadow-lg shadow-emerald-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Avg Wait Time</p>
              <p className="text-3xl font-black tracking-tight">{summary.avgWaitTime}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-200 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">VIP Today</p>
              <p className="text-3xl font-black tracking-tight">{summary.vipToday}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Insights Modal */}
      {showInsights && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9] sticky top-0 bg-white">
              <div>
                <h3 className="text-lg font-bold text-[#1A1A1A]">AI Analytics Insights</h3>
                <p className="text-xs text-[#5E5E5E]">Predictive trends and recommendations</p>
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
                    className="p-4 rounded-lg border flex gap-4"
                    style={{ backgroundColor: `${colors.bg}40`, borderColor: colors.border }}
                  >
                    <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ backgroundColor: `${colors.text}20` }}>
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: colors.text }}></div>
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1A1A1A] mb-1">{insight.title}</h4>
                      <p className="text-sm text-[#5E5E5E]">{insight.message}</p>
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
    </>
  )

  if (embedded) {
    return content
  }

  return (
    <Layout title="Customer Analytics">
      {content}
    </Layout>
  )
}

export default CustomerAnalytics
