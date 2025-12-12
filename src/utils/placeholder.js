// Placeholder data helpers for cards and tables across the dashboard UI.
import { BadgeDollarSign, BellDot, SmilePlus, UserCheck } from 'lucide-react'

export const quickActions = [
  {
    id: 'pending-requests',
    title: 'Pending Requests 📁',
    value: '12 awaiting review',
    icon: BellDot,
    note: 'Needs RM approval',
  },
  {
    id: 'customer-category',
    title: 'Customer Category 🏷',
    value: 'VIP | HNW',
    icon: BadgeDollarSign,
    note: 'Auto assignment',
  },
  {
    id: 'emotion-status',
    title: 'Emotion Status 🙂😠',
    value: 'Calm / Neutral',
    icon: SmilePlus,
    note: 'AI sentiment',
  },
  {
    id: 'visit-count',
    title: 'Visit Count 🔁',
    value: '04 recent visits',
    icon: UserCheck,
    note: 'Last 30 days',
  },
]

export const summaryMetrics = [
  {
    id: 'visitors-today',
    label: 'Visitors Today 👥',
    value: '128',
    trend: '+8% vs yesterday',
    gradient: 'from-[#6366F1] to-[#A855F7]',
  },
  {
    id: 'irritated-visitors',
    label: 'Irritated Customers 😠',
    value: '05',
    trend: 'Escalations triggered',
    gradient: 'from-[#A855F7] to-[#EC4899]',
  },
  {
    id: 'hnw-visitors',
    label: 'HNW Visitors 💎',
    value: '19',
    trend: 'VIP lounge engaged',
    gradient: 'from-[#0891b2] to-[#0ea5e9]',
  },
  {
    id: 'resolution-time',
    label: 'Avg Service Time ⏳',
    value: '06m 18s',
    trend: 'Queue optimized',
    gradient: 'from-[#0ea5e9] to-[#22d3ee]',
  },
]

export const logsData = [
  {
    name: 'Aditi Sharma',
    visitTime: '09:42 AM',
    status: 'Recognized',
    department: 'Priority Banking',
    priority: 'High',
  },
  {
    name: 'Rahul Iyer',
    visitTime: '10:05 AM',
    status: 'Pending Review',
    department: 'Retail Service',
    priority: 'Medium',
  },
  {
    name: 'Nisha Kapoor',
    visitTime: '11:27 AM',
    status: 'Flagged',
    department: 'Risk & Compliance',
    priority: 'Critical',
  },
  {
    name: 'Daniel Paul',
    visitTime: '12:16 PM',
    status: 'Recognized',
    department: 'Corporate Desk',
    priority: 'Low',
  },
]
