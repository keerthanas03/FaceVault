// Dashboard aggregates executive placeholders for FaceVault.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'

const createInitialTiles = () => ([
  { key: 'totalCustomersToday', title: 'Total Customers Today', helper: 'Across all branches', bg: '#D1E7FF', border: '#2563EB', value: '–' },
  { key: 'priorityCustomers', title: 'Priority Customers', helper: 'VIP / HNW flagged', bg: '#E9D5FF', border: '#7C3AED', value: '–' },
  { key: 'pendingIssues', title: 'Pending Issues', helper: 'Awaiting resolution', bg: '#FED7AA', border: '#EA580C', value: '–' },
  { key: 'avgWaitTime', title: 'Avg Wait Time', helper: 'Queue intelligence', bg: '#A7F3D0', border: '#059669', value: '–' },
])

const activities = [
  'HNW visitor welcomed at Chennai branch',
  'Irritated customer routed to resolution pod',
  'ATM outage ticket escalated to Ops',
]

const quickLinks = [
  { label: 'Monitor Arrivals', path: '/monitor-arrival', bg: '#DBEAFE', border: '#3B82F6' },
  { label: 'Priority Customers', path: '/priority-customers', bg: '#EDE9FE', border: '#8B5CF6' },
  { label: 'Pending Issues', path: '/pending-issues', bg: '#FED7AA', border: '#F97316' },
  { label: 'Customer Analytics', path: '/customer-analytics', bg: '#D1FAE5', border: '#10B981' },
]

const Dashboard = () => {
  const [summaryTiles, setSummaryTiles] = useState(createInitialTiles)

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/dashboard/summary')
        if (response.data?.success && response.data.data) {
          const { data } = response.data
          setSummaryTiles((prev) =>
            prev.map((tile) => ({
              ...tile,
              value: data[tile.key] ?? tile.value,
            }))
          )
        }
      } catch (_) {
        // Keep placeholders on error
      }
    }

    fetchSummary()
  }, [])

  return (
  <Layout title="Customer Intelligence Dashboard">
    <div className="space-y-8">
      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {summaryTiles.map((tile) => (
          <div
            key={tile.title}
            className="rounded-[20px] border-l-6 shadow-lg p-[24px] transition-all duration-500 hover:scale-[1.02] hover:shadow-xl"
            style={{
              backgroundColor: tile.bg,
              borderLeftColor: tile.border,
              boxShadow: '0 10px 40px rgba(0,0,0,0.08), 0 4px 20px rgba(0,0,0,0.04)'
            }}
          >
            <p className="text-sm font-medium text-[#1A1A1A] mb-2">{tile.title}</p>
            <p className="text-4xl font-bold text-[#1A1A1A] mb-1">{tile.value}</p>
            <p className="text-xs text-[#1A1A1A] opacity-75">{tile.helper}</p>
          </div>
        ))}
      </section>

      <section className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">Recognition Stream</h2>
            <p className="text-sm text-[#5E5E5E]">Live facial recognition monitoring system</p>
          </div>
          <div className="h-72 rounded-xl border-2 border-[#F2D7C9] bg-gradient-to-br from-[#FFF7ED] to-[#FDF2E9] shadow-inner flex items-center justify-center text-[#5E5E5E] transition-all duration-300 hover:shadow-lg">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#FF8C00]/20 flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-[#FF8C00]"></div>
              </div>
              <p className="font-medium">AI Camera Feed</p>
              <p className="text-xs mt-1">Awaiting connection</p>
            </div>
          </div>
        </Card>
        
        <Card className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">Recent Activities</h3>
            <p className="text-sm text-[#5E5E5E]">Real-time event log</p>
          </div>
          <ul className="space-y-4 text-sm">
            {activities.map((activity) => (
              <li key={activity} className="border-l-4 border-[#FF8C00] pl-4 py-2 bg-[#FFF7ED]/30 rounded-r-lg transition-all duration-300 hover:bg-[#FFF7ED]/50">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#FF8C00] mt-2 flex-shrink-0"></div>
                  <span className="text-[#1A1A1A] font-medium">{activity}</span>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">Quick Actions</h3>
            <p className="text-sm text-[#5E5E5E]">Access frequently used modules</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
          {quickLinks.map((link) => (
            <div
              key={link.label}
              className="rounded-xl border-l-4 shadow-lg p-5 flex flex-col justify-between transition-all duration-500 hover:scale-[1.03] hover:shadow-xl"
              style={{
                backgroundColor: link.bg,
                borderLeftColor: link.border,
                boxShadow: '0 10px 40px rgba(0,0,0,0.08), 0 4px 20px rgba(0,0,0,0.04)'
              }}
            >
              <div>
                <p className="text-lg font-bold text-[#1A1A1A] mb-1">{link.label}</p>
              </div>
              <Button variant="ghost" className="text-[#1A1A1A] hover:text-white hover:bg-[#FF8C00] transition-all duration-300">
                Launch →
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  </Layout>
)}

export default Dashboard
