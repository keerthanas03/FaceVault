import { supabase } from '../config/supabase.js';

export const getRequests = async (req, res) => {
    try {
        const { branch } = req.query;
        let query = supabase.from('pending_requests').select('*').order('created_at', { ascending: false });

        if (branch) query = query.eq('branch', branch);

        const { data, error } = await query;
        if (error) throw error;

        res.status(200).json({ success: true, requests: data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createRequest = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('pending_requests')
            .insert([req.body])
            .select()
            .single();

        if (error) throw error;

        // Create notification for the specific department
        await supabase
            .from('notifications')
            .insert([{
                title: 'New Service Request',
                message: `${req.body.customer} requested ${req.body.department} service.`,
                type: 'info',
                recipient: `${req.body.branch}:${req.body.department}`
            }]);

        res.status(201).json({ success: true, request: data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
