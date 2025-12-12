// Priority Customers controller – reads from Supabase priority_customers table

const { createClient } = require('@supabase/supabase-js')

// TEMP: reuse the same hardcoded Supabase credentials you used in authController.js
// Do NOT commit these to a public repo.
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const getPriorityCustomers = async (req, res) => {
  try {
    const { branch } = req.query

    let query = supabase
      .from('priority_customers')
      .select('id, segment, customer, branch, status, created_at')

    if (branch) {
      query = query.eq('branch', branch)
    }

    const { data, error } = await query

    if (error) {
      return res.status(500).json({ success: false, message: error.message })
    }

    return res.json({ success: true, customers: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load priority customers' })
  }
}

const createPriorityCustomer = async (req, res) => {
  try {
    const { customer, segment, branch, status } = req.body

    if (!customer || !segment || !branch || !status) {
      return res.status(400).json({ success: false, message: 'All fields are required' })
    }

    const { data, error } = await supabase
      .from('priority_customers')
      .insert({
        customer,
        segment,
        branch,
        status
      })
      .select()
      .single()

    if (error) {
      return res.status(500).json({ success: false, message: error.message })
    }

    return res.status(201).json({ success: true, customer: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create priority customer' })
  }
}

module.exports = {
  getPriorityCustomers,
  createPriorityCustomer,
}