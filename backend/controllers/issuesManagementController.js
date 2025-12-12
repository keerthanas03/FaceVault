// IssuesManagement controller – returns issues list from Supabase

const { createClient } = require('@supabase/supabase-js')

// Reuse same Supabase project as authController
// TEMP: hardcode local dev credentials – do not commit to public repos.
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const getIssues = async (req, res) => {
  try {
    const { branch } = req.query

    let query = supabase
      .from('pending_issues')
      .select('id, title, customer_name, branch, priority, status, raised_at, description, owner')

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

    return res.json({ success: true, issues: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load issues' })
  }
}

const createIssue = async (req, res) => {
  try {
    const { title, customer_name, branch, priority, status, description, owner, department } = req.body

    if (!title || !customer_name || !priority) {
      return res.status(400).json({ success: false, message: 'Title, customer name, and priority are required' })
    }

    const { data, error } = await supabase
      .from('pending_issues')
      .insert({
        title,
        customer_name,
        branch: branch || 'Main Branch',
        priority,
        status: status || 'Open',
        description: description || '',
        owner: owner || 'Unassigned',
        department: department || 'Operations'
      })
      .select()
      .single()

    if (error) {
      return res.status(500).json({ success: false, message: error.message })
    }

    return res.status(201).json({ success: true, issue: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create issue' })
  }
}

module.exports = {
  getIssues,
  createIssue,
}
