import { supabase } from '../config/supabase.js';
import { clearStallCache } from './stallController.js';

export const getAdminStalls = async (req, res, next) => {
    try {
        const { data: stalls, error } = await supabase
            .from('stalls')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(stalls);
    } catch (err) {
        next(err);
    }
};

export const createStall = async (req, res, next) => {
    try {
        const { data, error } = await supabase
            .from('stalls')
            .insert(req.body)
            .select()
            .single();

        if (error) throw error;
        clearStallCache();
        res.json(data);
    } catch (err) {
        next(err);
    }
};

export const getTransactions = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const start = (page - 1) * limit;

        let query = supabase
            .from('orders')
            .select(`
        id, amount_paise, status, created_at, student_id_str, razorpay_order_id,
        stalls(name), games(name), tiers(name)
      `, { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(start, start + limit - 1);

        if (req.query.status) {
            query = query.eq('status', req.query.status);
        }
        if (req.query.stall_id) {
            query = query.eq('stall_id', req.query.stall_id);
        }

        const { data, count, error } = await query;
        if (error) throw error;

        res.json({ data, count, page, limit });
    } catch (err) {
        next(err);
    }
};

export const getRevenueReport = async (req, res, next) => {
    try {
        const { data: allocations, error } = await supabase
            .from('stall_revenue_aggregation')
            .select('*');

        if (error) throw error;

        let totalCollected = 0;
        let totalOrganizer = 0;

        allocations.forEach(a => {
            totalCollected += a.total_paise || 0;
            totalOrganizer += a.organizer_share_paise || 0;
        });

        res.json({
            total_collected_paise: totalCollected,
            organizer_total_paise: totalOrganizer,
            per_stall: allocations
        });

    } catch (err) {
        next(err);
    }
};

export const getHouseLeaderboard = async (req, res, next) => {
    try {
        const { data, error } = await supabase
            .from('house_points')
            .select('*')
            .order('total_points', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (err) {
        next(err);
    }
};
