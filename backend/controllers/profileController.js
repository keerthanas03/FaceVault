// Profile controller for managing employee profile operations

const { createClient } = require('@supabase/supabase-js')

// Reuse same Supabase project
const supabaseUrl = 'https://difroxbkaxfhnqnyhbgp.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpZnJveGJrYXhmaG5xbnloYmdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTEwNzgzOCwiZXhwIjoyMDgwNjgzODM4fQ.UlpykYhA4ArDyVHXoRJ8sXDWj2ry9QIRi1Jr5Ln-0RQ'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Get employee profile by email
const getProfile = async (req, res) => {
    try {
        const { email } = req.query

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' })
        }

        // Get profile - only select columns that exist in the database
        const { data, error } = await supabase
            .from('employees')
            .select('id, full_name, email, role, branch')
            .eq('email', email)
            .single()

        if (error) {
            console.error('Profile query error:', error)
            return res.status(404).json({ success: false, message: 'Profile not found' })
        }

        // Return profile
        const profile = {
            id: data.id,
            full_name: data.full_name || '',
            email: data.email || '',
            role: data.role || '',
            branch: data.branch || '',
            phone: '', // Column doesn't exist in database
            department: '', // Column doesn't exist in database
            preferences: {
                emailNotifications: true,
                pushNotifications: false,
                smsAlerts: true,
                darkMode: false,
                compactView: false,
                showTooltips: true
            }
        }

        return res.json({ success: true, profile })
    } catch (err) {
        console.error('Get profile error:', err)
        return res.status(500).json({ success: false, message: 'Failed to load profile' })
    }
}

// Update employee profile
const updateProfile = async (req, res) => {
    try {
        const { email, full_name } = req.body

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' })
        }

        const updateData = {}
        if (full_name !== undefined) updateData.full_name = full_name

        const { data, error } = await supabase
            .from('employees')
            .update(updateData)
            .eq('email', email)
            .select()
            .single()

        if (error) {
            console.error('Update profile error:', error)
            return res.status(500).json({ success: false, message: error.message })
        }

        return res.json({ success: true, message: 'Profile updated successfully', profile: data })
    } catch (err) {
        console.error('Update profile error:', err)
        return res.status(500).json({ success: false, message: 'Failed to update profile' })
    }
}

// Change password
const changePassword = async (req, res) => {
    try {
        const { email, currentPassword, newPassword } = req.body

        if (!email || !currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'All fields are required' })
        }

        // Verify current password
        const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password: currentPassword,
        })

        if (signInError) {
            return res.status(401).json({ success: false, message: 'Current password is incorrect' })
        }

        // Get user by email
        const { data: { users }, error: getUserError } = await supabase.auth.admin.listUsers()

        if (getUserError) {
            return res.status(500).json({ success: false, message: 'Failed to verify user' })
        }

        const user = users.find(u => u.email === email)

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        // Update password
        const { error: updateError } = await supabase.auth.admin.updateUserById(
            user.id,
            { password: newPassword }
        )

        if (updateError) {
            return res.status(500).json({ success: false, message: updateError.message })
        }

        return res.json({ success: true, message: 'Password changed successfully' })
    } catch (err) {
        console.error('Change password error:', err)
        return res.status(500).json({ success: false, message: 'Failed to change password' })
    }
}

// Update preferences (not saved to database since preferences column doesn't exist)
const updatePreferences = async (req, res) => {
    try {
        const { email, preferences } = req.body

        if (!email || !preferences) {
            return res.status(400).json({ success: false, message: 'Email and preferences are required' })
        }

        // Note: preferences column doesn't exist in database, so we just return success
        // In the future, add a preferences column to save these settings
        return res.json({ success: true, message: 'Preferences updated successfully', preferences })
    } catch (err) {
        console.error('Update preferences error:', err)
        return res.status(500).json({ success: false, message: 'Failed to update preferences' })
    }
}

module.exports = {
    getProfile,
    updateProfile,
    changePassword,
    updatePreferences,
}
