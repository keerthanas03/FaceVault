// Dashboard controller for summary cards

// For now, this returns static demo data.
// Later, you can replace this with real Supabase aggregates
// (e.g., counts from customers, visits, etc.).

const getSummary = async (req, res) => {
  try {
    // In the future, use req.query.branch or req.user.branch
    // to return branch-specific metrics.

    const data = {
      totalCustomersToday: 128,
      priorityCustomers: 32,
      pendingIssues: 11,
      avgWaitTime: '04m 18s',
    }

    return res.json({ success: true, data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load dashboard summary' })
  }
}

module.exports = {
  getSummary,
}
