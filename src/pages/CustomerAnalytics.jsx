// CustomerAnalytics page presents placeholder charts for visitor trends.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { X } from 'lucide-react'

const CustomerAnalytics = () => {
  const [analyticsCards, setAnalyticsCards] = useState([])
  const [summary, setSummary] = useState({
    totalVisitors: 0,
    satisfactionRate: 0,
    avgWaitTime: '0m',
    vipToday: 0
  })
  const [showInsights, setShowInsights] = useState(false)
  const [insights, setInsights] = useState([])
  const [generatingInsights, setGeneratingInsights] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    fetchAnalytics()
  }, [user?.branch])

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/customer-analytics', {
        params: {
          branch: user?.branch || undefined,
        },
      })

      if (response.data?.success && Array.isArray(response.data.analytics)) {
        setAnalyticsCards(response.data.analytics)
      }

      if (response.data?.summary) {
        setSummary(response.data.summary)
      }
    } catch (_) {
      // keep empty state on error
    }
  }

  const handleExportReport = () => {
    if (analyticsCards.length === 0) {
      alert('No data to export')
      return
    }

    // Create report
    const report = {
      generated_at: new Date().toISOString(),
      summary,
      analytics: analyticsCards.map(card => ({
        category: card.title,
        description: card.description,
        key_metric: card.data
      }))
    }

    const dataStr = JSON.stringify(report, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `customer_analytics_${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleGenerateInsights = () => {
    setGeneratingInsights(true)

    // Simulate AI-generated insights
    setTimeout(() => {
      const generatedInsights = [
        {
          title: 'Peak Traffic Alert',
          message: 'Expect 25% higher footfall tomorrow between 10 AM - 12 PM based on historical trends.',
          type: 'alert'
        },
        {
          title: 'VIP Engagement',
          message: 'VIP customer visits have increased by 15% this week. Consider assigning dedicated staff.',
          type: 'success'
        },
        {
          title: 'Wait Time Optimization',
          message: 'Average wait time spikes to 12 mins on Fridays. Increasing desk staff by 1 could reduce this to 5 mins.',
          type: 'warning'
        },
        {
          title: 'Customer Sentiment',
          message: 'Post-visit surveys indicate "Staff Friendliness" is the top driver for satisfaction scores this month.',
          type: 'info'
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
    <Layout title="Customer Analytics">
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

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#1A1A1A]">Summary Insights</h3>
            <span className="text-xs text-[#5E5E5E]">Updated 5 mins ago</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-[#DBEAFE]/30">
              <p className="text-2xl font-bold text-[#3B82F6]">{summary.totalVisitors.toLocaleString()}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Total Visitors</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#F3E8FF]/30">
              <p className="text-2xl font-bold text-[#8B5CF6]">{summary.satisfactionRate}%</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Satisfaction Rate</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#D1FAE5]/30">
              <p className="text-2xl font-bold text-[#10B981]">{summary.avgWaitTime}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">Avg Wait Time</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-[#FEF3C7]/30">
              <p className="text-2xl font-bold text-[#F59E0B]">{summary.vipToday}</p>
              <p className="text-xs text-[#5E5E5E] uppercase tracking-wider">VIP Today</p>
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
    </Layout>
  )
}

export default CustomerAnalytics
