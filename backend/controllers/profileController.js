import { supabase } from '../config/supabase.js';

export const getProfile = async (req, res) => {
    try {
        const { email } = req.query;
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        const { data, error } = await supabase
            .from('employees')
            .select('*')
            .eq('email', email)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                // Profile not found in employees table, create it from auth defaults if user matches
                const authUser = req.user;
                if (authUser && authUser.email === email) {
                    const { data: newProfile, error: insertError } = await supabase
                        .from('employees')
                        .insert([{
                            email: authUser.email,
                            full_name: authUser.full_name || authUser.name || 'Admin User',
                            role: authUser.role || 'Branch Manager',
                            branch: authUser.branch || 'Main Branch'
                        }])
                        .select()
                        .single();

                    if (!insertError) {
                        return res.status(200).json({ success: true, profile: newProfile });
                    }
                }
                return res.status(404).json({ success: false, message: 'Profile not found' });
            }
            throw error;
        }

        res.status(200).json({ success: true, profile: data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { email, full_name, preferences } = req.body;

        let updateData = {};
        if (full_name !== undefined) updateData.full_name = full_name;
        if (preferences !== undefined) updateData.preferences = preferences;

        const { data, error } = await supabase
            .from('employees')
            .update(updateData)
            .eq('email', email)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({ success: true, profile: data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const changePassword = async (req, res) => {
    try {
        const { email, currentPassword, newPassword } = req.body;

        // Supabase Auth change password
        const { error } = await supabase.auth.updateUser({
            password: newPassword
        });

        if (error) throw error;

        res.status(200).json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updatePreferences = async (req, res) => {
    try {
        const { email, preferences } = req.body;

        const { data, error } = await supabase
            .from('employees')
            .update({ preferences })
            .eq('email', email)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({ success: true, preferences: data.preferences });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
