// EmployeeManagement controller – returns employee list from Supabase

const { createClient } = require('@supabase/supabase-js')
const bcrypt = require('bcrypt')

// Reuse same Supabase project as authController
// TEMP: hardcode local dev credentials – do not commit to public repos.
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const getEmployees = async (req, res) => {
  try {
    const { branch } = req.query

    // Select columns that definitely exist
    // Note: department might not exist, using branch instead
    let query = supabase
      .from('employees')
      .select('id, full_name, role, email, branch')
      .order('full_name', { ascending: true })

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

    // Map to frontend expected format if needed
    const employees = data.map(emp => ({
      ...emp,
      name: emp.full_name, // Map full_name to name for frontend consistency
      status: 'Active', // Default status
      last_activity: 'Just now' // Placeholder
    }))

    return res.json({ success: true, employees })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load employees' })
  }
}

const createEmployee = async (req, res) => {
  try {
    const { name, email, role, branch, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    const { data, error } = await supabase
      .from('employees')
      .insert([
        {
          full_name: name, // Map name to full_name
          email,
          role: role || 'Employee',
          branch: branch || 'Main Branch',
          password_hash: hashedPassword
        }
      ])
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return res.status(500).json({ success: false, message: error.message })
    }

    return res.json({ success: true, employee: data })
  } catch (err) {
    console.error('Create error:', err)
    return res.status(500).json({ success: false, message: 'Failed to create employee' })
  }
}

module.exports = {
  getEmployees,
  createEmployee
}
