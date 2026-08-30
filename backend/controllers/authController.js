import { supabase } from '../config/supabase.js';

export const registerEmployee = async (req, res) => {
    try {
        console.log('=== Registration Request Received ===');
        console.log('Request body:', JSON.stringify(req.body, null, 2));

        const { email, password, fullName, role, branch } = req.body;

        console.log('Extracted fields:', { email, fullName, role, branch, hasPassword: !!password });

        if (!email || !password) {
            console.error('Missing required fields:', { email: !!email, password: !!password });
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        // 1. Sign up user with Supabase Auth
        console.log('Attempting Supabase signup...');
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role,
                    branch
                }
            }
        });

        if (authError) {
            console.error('Supabase Auth Error:', authError);
            return res.status(400).json({ success: false, message: authError.message });
        }

        console.log('Supabase signup successful, User ID:', authData.user?.id);

        // 2. Insert into employees table (public profile)
        console.log('Creating employee profile...');
        const { error: profileError } = await supabase
            .from('employees')
            .upsert({
                id: authData.user.id,
                email,
                full_name: fullName,
                role,
                branch
            });

        if (profileError) {
            console.error('Profile creation error:', profileError);
        } else {
            console.log('Employee profile created successfully');
        }

        console.log('Registration complete, sending response');
        res.status(201).json({
            success: true,
            user: authData.user,
            session: authData.session
        });
    } catch (error) {
        console.error('=== Registration Exception ===');
        console.error('Error:', error);
        console.error('Stack:', error.stack);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const loginEmployee = async (req, res) => {
    try {
        const { email, password } = req.body;
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;

        // Fetch rich profile from employees table if it exists
        const { data: profile } = await supabase
            .from('employees')
            .select('*')
            .eq('id', data.user.id)
            .single();

        const userMeta = data.user.user_metadata || {};

        res.json({
            success: true,
            user: data.user,
            session: data.session,
            employee: {
                id: data.user.id,
                email: data.user.email,
                fullName: profile?.full_name || userMeta.full_name || data.user.email?.split('@')[0] || 'Staff Member',
                role: profile?.role || userMeta.role || 'Bank Employee',
                branch: profile?.branch || userMeta.branch || 'Main Branch',
                preferences: profile?.preferences
            },
            token: data.session.access_token
        });
    } catch (error) {
        res.status(401).json({ success: false, message: error.message });
    }
};

export const getMe = async (req, res) => {
    try {
        // The protect middleware will attach the user to req.user
        res.json({ success: true, employee: req.user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllEmployees = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('employees')
            .select('id, full_name, role, branch, email')
            .order('full_name');

        if (error) throw error;

        res.json({ success: true, employees: data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
