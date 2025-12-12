// Monitor Arrival controller – returns live recognition events
// For now, this returns static demo data per branch.

const getEvents = async (req, res) => {
  try {
    const { branch } = req.query

    const events = [
      { id: 1, branch: 'Chennai', event: 'Camera #2 detected returning premium customer', type: 'success', time: '10:05 AM' },
      { id: 2, branch: 'Chennai', event: 'New visitor waiting for verification', type: 'info', time: '10:03 AM' },
      { id: 3, branch: 'Chennai', event: 'Alert: manual review requested at Chennai branch', type: 'warning', time: '10:01 AM' },
    ]

    const filtered = branch
      ? events.filter((e) => e.branch === branch)
      : events

    return res.json({ success: true, events: filtered })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load monitor arrival events' })
  }
}

module.exports = {
  getEvents,
}
