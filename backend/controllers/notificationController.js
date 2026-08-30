import { supabase } from '../config/supabase.js';

export const getNotifications = async (req, res) => {
    try {
        const { role, branch } = req.user;

        // Base query - fetch all notifications that might apply
        let query = supabase
            .from('notifications')
            .select('*')
            .order('created_at', { ascending: false });

        // Filter based on branch (all notifications should belong to a branch)
        // We assume 'recipient' contains either 'BranchName' or 'BranchName:Role'
        query = query.ilike('recipient', `%${branch}%`);

        const { data, error } = await query;
        if (error) throw error;

        // Backend Filter for precision
        const filteredData = data.filter(notif => {
            // Case 1: Notification is for the general branch (everyone sees)
            if (notif.recipient === branch) return true;

            // Case 2: User is a Manager (sees everything in the branch)
            if (role === 'Branch Manager' || role === 'Assistant Branch Manager') return true;

            // Case 3: Notification is specifically for this user's role/department
            const targetRole = notif.recipient.split(':')[1];
            if (targetRole === role) return true;

            return false;
        });

        res.status(200).json({ success: true, notifications: filteredData });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const markAsRead = async (req, res) => {
    try {
        const { error } = await supabase
            .from('notifications')
            .update({ read: true })
            .in('id', req.body.ids);

        if (error) throw error;
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteNotifications = async (req, res) => {
    try {
        const { error } = await supabase
            .from('notifications')
            .delete()
            .in('id', req.body.ids);

        if (error) throw error;
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
