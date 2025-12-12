// Pending Issues controller – returns backlog issues per branch
// For now, returns static demo data. Later you can replace this
// with real Supabase queries filtered by branch.

const getPendingIssues = async (req, res) => {
  try {
    const { branch } = req.query

    const issues = [
      { id: 'ISS-204', title: 'ATM cash-out alert', owner: 'Ops Team', status: 'Investigating', updated: '09:24 AM', priority: 'high', branch: 'Chennai' },
      { id: 'ISS-205', title: 'Irritated VIP at Chennai', owner: 'Relationship Lead', status: 'Follow-up', updated: '10:12 AM', priority: 'critical', branch: 'Chennai' },
      { id: 'ISS-208', title: 'Queue overflow - Coimbatore', owner: 'Branch Manager', status: 'Pending', updated: '11:05 AM', priority: 'medium', branch: 'Coimbatore' },
    ]

    const filtered = branch
      ? issues.filter((i) => i.branch === branch)
      : issues

    return res.json({ success: true, issues: filtered })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load pending issues' })
  }
}

module.exports = {
  getPendingIssues,
}
