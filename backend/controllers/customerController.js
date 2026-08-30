import { supabase } from '../config/supabase.js';

export const getCustomers = async (req, res) => {
    try {
        const { branch } = req.query;
        let query = supabase
            .from('customers')
            .select('*')
            .order('created_at', { ascending: false });

        if (branch) {
            query = query.eq('branch', branch);
        }

        const { data, error } = await query;

        if (error) throw error;

        res.status(200).json({ success: true, customers: data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('Fetching customer with ID:', id);
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error) {
            console.error('Supabase Error:', error);
            throw error;
        }
        if (!data) return res.status(404).json({ success: false, message: 'Customer record not found in Supabase' });

        res.status(200).json({ success: true, customer: data });
    } catch (error) {
        console.error('Fetch Error:', error.message);
        res.status(500).json({ success: false, message: error.message, error: error });
    }
};

export const createCustomer = async (req, res) => {
    try {
        if (req.body.segment === 'HNW' && !req.body.assigned_employee_id) {
            return res.status(400).json({ success: false, message: 'HNW customers must have an assigned Bank Employee.' });
        }

        const { data, error } = await supabase
            .from('customers')
            .insert([req.body])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({ success: true, customer: data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const updateCustomer = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('customers')
            .update(req.body)
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({ success: true, customer: data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const addNote = async (req, res) => {
    try {
        const { text, addedBy } = req.body;
        const { data, error } = await supabase
            .from('customer_notes')
            .insert([{
                customer_id: req.params.id,
                text,
                added_by: addedBy
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({ success: true, note: data });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
