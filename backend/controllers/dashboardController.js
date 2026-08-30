import { supabase } from '../config/supabase.js';

export const getDashboardStats = async (req, res) => {
    try {
        const { branch } = req.query;

        // 1. Total Customers in branch today (based on status or last_visit)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let customerQuery = supabase.from('customers').select('*', { count: 'exact' });
        if (branch) customerQuery = customerQuery.eq('branch', branch);
        const { count: totalCustomers } = await customerQuery;

        // 2. Priority Customers (VIP/HNW)
        let priorityQuery = supabase.from('customers').select('*', { count: 'exact' }).in('segment', ['VIP', 'HNW']);
        if (branch) priorityQuery = priorityQuery.eq('branch', branch);
        const { count: priorityCount } = await priorityQuery;

        // 3. Pending Issues
        let issuesQuery = supabase.from('issues').select('*', { count: 'exact' }).eq('status', 'Open');
        if (branch) issuesQuery = issuesQuery.eq('branch', branch);
        const { count: pendingIssues } = await issuesQuery;

        // 4. Customers currently In Branch
        let inBranchQuery = supabase.from('customers').select('*', { count: 'exact' }).eq('status', 'In Branch');
        if (branch) inBranchQuery = inBranchQuery.eq('branch', branch);
        const { count: inBranchCount } = await inBranchQuery;

        res.status(200).json({
            success: true,
            stats: {
                totalCustomers: totalCustomers || 0,
                priorityCustomers: priorityCount || 0,
                pendingIssues: pendingIssues || 0,
                activeSessions: inBranchCount || 0
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
