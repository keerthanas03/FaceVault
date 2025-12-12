// Auth controller for handling signup and login via Supabase

const { createClient } = require('@supabase/supabase-js')

// TEMP: hardcode Supabase credentials for local development
// Do NOT commit these to any public repository.
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const signup = async (req, res) => {
  const { fullName, email, password, role, branch } = req.body

  if (!fullName || !email || !password || !role || !branch) {
    return res.status(400).json({ success: false, message: 'Missing required fields' })
  }

  try {
    const { data: userResult, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, role, branch },
    })

    if (createError) {
      return res.status(400).json({ success: false, message: createError.message })
    }

    const supabaseUser = userResult.user

    const { error: employeeError } = await supabase
      .from('employees')
      .insert({ full_name: fullName, email, role, branch })

    if (employeeError) {
      return res.status(500).json({ success: false, message: employeeError.message })
    }

    return res.status(201).json({
      success: true,
      message: 'Signup Successful',
      user: {
        id: supabaseUser.id,
        email: supabaseUser.email,
        fullName,
        role,
        branch,
      },
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Internal server error' })
  }
}

const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Missing email or password' })
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return res.status(401).json({ success: false, message: error.message })
    }

    const { session, user } = data

    const { data: employee, error: employeeError } = await supabase
      .from('employees')
      .select('full_name, role, branch')
      .eq('email', email)
      .single()

    if (employeeError) {
      return res.status(500).json({ success: false, message: employeeError.message })
    }

    return res.status(200).json({
      success: true,
      message: 'Login Successful',
      session,
      user,
      employee,
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Internal server error' })
  }
}

module.exports = {
  signup,
  login,
}
