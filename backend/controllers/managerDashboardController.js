// ManagerDashboard controller – returns aggregated KPIs and branch performance

const getManagerDashboard = async (req, res) => {
  try {
    // Fetch KPI data (mock aggregation for now)
    const kpis = [
      { title: 'Customer Satisfaction', value: '92%', detail: 'Rolling 7 days', trend: '+2.3%', color: '#10B981' },
      { title: 'Average Resolution Time', value: '05m 11s', detail: 'Across all branches', trend: '-18s', color: '#3B82F6' },
      { title: 'Priority Alerts Resolved', value: '86%', detail: 'This week', trend: '+5.1%', color: '#8B5CF6' },
    ]

    // Fetch branch performance (mock aggregation for now)
    const branches = [
      { name: 'Chennai', performance: '+18%', metric: 'wait time improvement', status: 'excellent', color: '#10B981' },
      { name: 'Salem', performance: '6m', metric: 'escalation resolution', status: 'good', color: '#3B82F6' },
      { name: 'Tiruchirappalli', performance: '+24%', metric: 'VIP footfall increase', status: 'warning', color: '#F59E0B' },
      { name: 'Coimbatore', performance: '94%', metric: 'recognition accuracy', status: 'good', color: '#8B5CF6' },
    ]

    return res.json({
      success: true,
      data: {
        kpis,
        branches,
      },
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load manager dashboard' })
  }
}

module.exports = {
  getManagerDashboard,
}
