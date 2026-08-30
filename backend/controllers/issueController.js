import { supabase } from '../config/supabase.js';

export const getIssues = async (req, res) => {
    try {
        const { branch, status } = req.query;
        let query = supabase.from('issues').select('*').order('created_at', { ascending: false });

        if (branch) query = query.eq('branch', branch);
        if (status) query = query.eq('status', status);

        const { data, error } = await query;
        if (error) throw error;

        res.status(200).json({ success: true, issues: data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createIssue = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('issues')
            .insert([req.body])
            .select()
            .single();

        if (error) throw error;

        // Create notification for the specific department
        await supabase
            .from('notifications')
            .insert([{
                title: 'New Issue Logged',
                message: `Task: "${req.body.title}" for ${req.body.customer_name} requires attention.`,
                type: req.body.priority === 'Critical' ? 'alert' : 'warning',
                recipient: `${req.body.branch}:${req.body.department}`
            }]);

        res.status(201).json({ success: true, issue: data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const updateIssue = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('issues')
            .update(req.body)
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.status(200).json({ success: true, issue: data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
