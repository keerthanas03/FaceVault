// VisitHistory controller – returns visit history from Supabase

const { createClient } = require('@supabase/supabase-js')

// Reuse same Supabase project as authController
// TEMP: hardcode local dev credentials – do not commit to public repos.
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const getVisitHistory = async (req, res) => {
  try {
    const { branch } = req.query

    let query = supabase
      .from('visit_history')
      .select('id, customer_name, visit_time, outcome_status, confidence, branch')
      .order('visit_time', { ascending: false })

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

    return res.json({ success: true, visits: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load visit history' })
  }
}

module.exports = {
  getVisitHistory,
}
