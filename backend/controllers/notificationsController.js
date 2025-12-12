// Notifications controller – returns notifications from Supabase

const { createClient } = require('@supabase/supabase-js')

// Reuse same Supabase project as authController
// TEMP: hardcode local dev credentials – do not commit to public repos.
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const getNotifications = async (req, res) => {
  try {
    const { branch } = req.query

    let query = supabase
      .from('notifications')
      .select('id, title, message, type, branch, created_at')
      .order('created_at', { ascending: false })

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

    return res.json({ success: true, notifications: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load notifications' })
  }
}

module.exports = {
  getNotifications,
}
