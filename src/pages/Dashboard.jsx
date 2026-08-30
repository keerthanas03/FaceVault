import { useEffect, useState } from 'react'
import axios from 'axios'
import { NavLink } from 'react-router-dom'
import {
  Users,
  UserSquare2,
  AlertTriangle,
  History,
  Video,
  ShieldCheck,
  PieChart
} from 'lucide-react'
import Layout from '../components/Layout'
import Card from '../components/Card'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

import CustomerAnalytics from './CustomerAnalytics'

const createInitialTiles = () => ([
  { key: 'totalCustomersToday', title: 'Total Customers', helper: 'Active customers', icon: Users, color: 'orange', value: '128' },
  { key: 'priorityCustomers', title: 'Priority Customers', helper: 'VIP & HNW flagged', icon: UserSquare2, color: 'amber', value: '32' },
  { key: 'pendingIssues', title: 'Pending Issues', helper: 'Resolution queue', icon: AlertTriangle, color: 'rose', value: '12' },
  { key: 'avgWaitTime', title: 'Avg Wait Time', helper: 'Queue performance', icon: History, color: 'emerald', value: '4m' },
])

const quickLinks = [
  { label: 'Monitor Arrivals', path: '/monitor-arrival', icon: Video, color: 'orange' },
  { label: 'Priority Customers', path: '/customers?filter=VIP', icon: Users, color: 'amber' }, // Redirect to customers with filter
  { label: 'Issues Management', path: '/issues-management', icon: ShieldCheck, color: 'rose' },
  { label: 'Pending Requests', path: '/pending-requests', icon: AlertTriangle, color: 'emerald' },
]

const Dashboard = () => {
  const { user } = useAuth()
  const [summaryTiles, setSummaryTiles] = useState(createInitialTiles)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (user?.accessToken) {
      fetchStats()
    }
  }, [user])

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })
      if (response.data.success) {
        const { stats } = response.data
        setSummaryTiles([
          { key: 'totalCustomersToday', title: 'Total Customers', helper: 'Active registry', icon: Users, color: 'orange', value: stats.totalCustomers.toString() },
          { key: 'priorityCustomers', title: 'Priority Customers', helper: 'VIP & HNW flagged', icon: UserSquare2, color: 'amber', value: stats.priorityCustomers.toString() },
          { key: 'pendingIssues', title: 'Pending Issues', helper: 'Resolution queue', icon: AlertTriangle, color: 'rose', value: stats.pendingIssues.toString() },
          { key: 'activeSessions', title: 'In Branch Now', helper: 'Queue performance', icon: History, color: 'emerald', value: stats.activeSessions.toString() },
        ])
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error)
    }
  }

  return (
    <Layout title="Branch Operations" subtitle="Real-time operational intelligence and customer insights">
      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100/50 p-1 rounded-xl w-fit mb-6 border border-slate-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'overview'
            ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
            : 'text-slate-500 hover:text-slate-900'
            }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'analytics'
            ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
            : 'text-slate-500 hover:text-slate-900'
            }`}
        >
          Analytics
        </button>
      </div>

      {activeTab === 'overview' ? (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <section className="bg-gradient-to-r from-orange-600 to-amber-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl shadow-orange-200/50">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>

            <div className="relative z-10">
              <h1 className="text-3xl font-black mb-2 tracking-tight">Welcome back, {user?.fullName || user?.email?.split('@')[0] || 'Officer'}</h1>
              <p className="text-orange-100 font-medium max-w-xl">
                Secure Core is active. You have <span className="font-bold text-white bg-white/20 px-2 py-0.5 rounded-md">{summaryTiles[2].value} pending items</span> requiring your attention.
              </p>
            </div>
          </section>

          {/* Stats Grid */}
          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl p-5 bg-gradient-to-br from-orange-400 to-amber-600 shadow-lg shadow-orange-200 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Total Customers</p>
                <p className="text-3xl font-black tracking-tight">{summaryTiles[0].value}</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-purple-200 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Priority Customers</p>
                <p className="text-3xl font-black tracking-tight">{summaryTiles[1].value}</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-rose-500 to-red-600 shadow-lg shadow-rose-200 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">Pending Issues</p>
                <p className="text-3xl font-black tracking-tight">{summaryTiles[2].value}</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-2 translate-y-2 group-hover:scale-110 transition-transform">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-200 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[11px] font-black uppercase tracking-widest opacity-80 mb-2">In Branch Now</p>
                <p className="text-3xl font-black tracking-tight">{summaryTiles[3].value}</p>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-3 translate-y-3 group-hover:scale-110 transition-transform">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v5h5"></path><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"></path><path d="M12 7v5l4 2"></path></svg>
              </div>
            </div>
          </section>

          {/* Main Sections */}
          <div className="space-y-4">
            {/* Activity Log */}
            <section className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold text-slate-900">Activity Log</h2>
                <button className="text-xs font-bold text-slate-500 hover:text-slate-900">View All</button>
              </div>
              <div className="premium-card p-6">
                <div className="space-y-6">
                  {[
                    { time: '2m ago', type: 'VIP', text: 'Premium customer John D. entered branch', color: 'orange' },
                    { time: '15m ago', type: 'ISSUE', text: 'Operational alert: ATM #4 Offline', color: 'amber' },
                    { time: '28m ago', type: 'STAFF', text: 'Manager updated branch shift schedule', color: 'slate' },
                    { time: '1h ago', type: 'HNW', text: 'Sarah M. requested RM appointment', color: 'amber' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-4 group">
                      <div className="flex flex-col items-center">
                        <div className={`h-2.5 w-2.5 rounded-full bg-${item.color}-500 ring-4 ring-${item.color}-50 group-hover:scale-125 transition-transform duration-300`}></div>
                        <div className="w-0.5 flex-1 bg-slate-100 my-1"></div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-bold text-${item.color}-600 uppercase tracking-tighter`}>{item.type}</span>
                          <span className="text-[10px] text-slate-400 font-medium">• {item.time}</span>
                        </div>
                        <p className="text-sm font-medium text-slate-700 leading-tight">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Quick Commands */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 px-2">Quick Commands</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {quickLinks.map((link) => (
                <NavLink key={link.label} to={link.path} className="group relative overflow-hidden rounded-2xl p-5 bg-white border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className={`absolute top-0 right-0 p-16 bg-${link.color}-50 rounded-bl-full -mr-8 -mt-8 opacity-50 group-hover:scale-110 transition-transform duration-500`}></div>
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={`p-3 rounded-xl bg-gradient-to-br from-${link.color}-500 to-${link.color}-600 text-white shadow-lg shadow-${link.color}-200 group-hover:scale-110 transition-transform duration-300`}>
                      <link.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-${link.color}-600 transition-colors">{link.label}</h3>
                      <p className="text-xs font-medium text-slate-500">Access module</p>
                    </div>
                  </div>
                </NavLink>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <CustomerAnalytics embedded={true} />
      )}
    </Layout>
  )
}

export default Dashboard
