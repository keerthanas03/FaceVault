// BranchSettings controller – returns branch configuration from Supabase

const { createClient } = require('@supabase/supabase-js')

// Reuse same Supabase project as authController
// TEMP: hardcode local dev credentials – do not commit to public repos.
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const getBranchSettings = async (req, res) => {
  try {
    const { branch } = req.query

    // Try to get by main branch name
    const mainBranch = branch && branch.includes(' - ') ? branch.split(' - ')[0] : branch || 'Main Branch'

    const { data, error } = await supabase
      .from('branch_settings')
      .select('*')
      .eq('branch', mainBranch)
      .single()

    if (error) {
      // Return default settings if not found
      return res.json({
        success: true,
        settings: {
          recognition_sensitivity: 75,
          priority_sla_minutes: 5,
          auto_escalation_enabled: true,
          notification_preferences: {
            email: true,
            sms: false,
            push: true,
          },
        },
      })
    }

    return res.json({ success: true, settings: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load branch settings' })
  }
}

const updateBranchSettings = async (req, res) => {
  try {
    const {
      branch,
      recognition_sensitivity,
      priority_sla_minutes,
      auto_escalation_enabled,
      notification_preferences
    } = req.body

    const mainBranch = branch && branch.includes(' - ') ? branch.split(' - ')[0] : branch || 'Main Branch'

    // Upsert settings for the branch
    const { data, error } = await supabase
      .from('branch_settings')
      .upsert({
        branch: mainBranch,
        recognition_sensitivity,
        priority_sla_minutes,
        auto_escalation_enabled,
        notification_preferences,
        updated_at: new Date()
      }, { onConflict: 'branch' })
      .select()
      .single()

    if (error) {
      return res.status(500).json({ success: false, message: error.message })
    }

    return res.json({ success: true, settings: data })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update branch settings' })
  }
}

module.exports = {
  getBranchSettings,
  updateBranchSettings
}
