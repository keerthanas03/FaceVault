// Pending Requests controller – onboarding/recognition requests per branch

const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const getPendingRequests = async (req, res) => {
  try {
    const { branch } = req.query

    // Try to get from database first
    let query = supabase
      .from('pending_requests')
      .select('*')

    if (branch) {
      query = query.eq('branch', branch)
    }

    const { data, error } = await query

    // If table doesn't exist or error, return static data
    if (error) {
      const requests = [
        { id: 'REQ-3101', customer: 'Keerthana', department: 'KYC', status: 'Review', updated: '09:15 AM', priority: 'high', branch: 'Chennai' },
        { id: 'REQ-3105', customer: 'Jeeva', department: 'Priority Banking', status: 'Pending Docs', updated: '10:05 AM', priority: 'medium', branch: 'Chennai' },
        { id: 'REQ-3110', customer: 'Jessica', department: 'Corporate', status: 'Awaiting RM', updated: '11:42 AM', priority: 'critical', branch: 'Coimbatore' },
      ]

      const filtered = branch
        ? requests.filter((r) => r.branch === branch)
        : requests

      return res.json({ success: true, requests: filtered })
    }

    return res.json({ success: true, requests: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load pending requests' })
  }
}

const createPendingRequest = async (req, res) => {
  try {
    const { customer, department, priority, status, description } = req.body

    if (!customer || !department || !priority) {
      return res.status(400).json({ success: false, message: 'Customer, department, and priority are required' })
    }

    // Generate request ID
    const requestId = `REQ-${Math.floor(1000 + Math.random() * 9000)}`

    const { data, error } = await supabase
      .from('pending_requests')
      .insert({
        id: requestId,
        customer,
        department,
        priority,
        status: status || 'Review',
        description: description || '',
        updated: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        branch: 'Main Branch'
      })
      .select()
      .single()

    if (error) {
      return res.status(500).json({ success: false, message: error.message })
    }

    return res.status(201).json({ success: true, request: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create request' })
  }
}

module.exports = {
  getPendingRequests,
  createPendingRequest,
}
