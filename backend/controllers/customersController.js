// Customers controller – returns customer list from Supabase

const { createClient } = require('@supabase/supabase-js')

// Reuse same Supabase project as authController
// TEMP: hardcode local dev credentials – do not commit to public repos.
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const getCustomers = async (req, res) => {
  try {
    const { branch } = req.query

    let query = supabase
      .from('customers')
      .select('id, account_no, name, segment, last_visit, status, branch')

    // If branch is something like "Chennai - Pazhavanthangal",
    // use only the main city part for filtering so it matches
    // rows where branch is stored as just "Chennai".
    if (branch) {
      const mainBranch = branch.includes(' - ')
        ? branch.split(' - ')[0]
        : branch

      query = query.ilike('branch', `%${mainBranch}%`)
    }

    const { data, error } = await query

    if (error) {
      return res.status(500).json({ success: false, message: error.message })
    }

    return res.json({ success: true, customers: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load customers' })
  }
}

const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('customers')
      .select('id, account_no, name, segment, last_visit, status, branch')
      .eq('id', id)
      .single()

    if (error) {
      return res.status(404).json({ success: false, message: 'Customer not found' })
    }

    return res.json({ success: true, customer: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load customer' })
  }
}

const createCustomer = async (req, res) => {
  try {
    const { account_no, name, segment, status, branch, last_visit } = req.body

    if (!account_no || !name) {
      return res.status(400).json({ success: false, message: 'Account number and name are required' })
    }

    const { data, error } = await supabase
      .from('customers')
      .insert({
        account_no,
        name,
        segment: segment || 'Regular',
        status: status || 'In Branch',
        branch: branch || 'Main Branch',
        last_visit: last_visit || 'Today'
      })
      .select()
      .single()

    if (error) {
      return res.status(500).json({ success: false, message: error.message })
    }

    return res.status(201).json({ success: true, customer: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create customer' })
  }
}

module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
}
