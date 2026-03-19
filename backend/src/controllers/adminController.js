import { supabase } from '../config/supabase.js';
import { clearStallCache } from './stallController.js';
import { razorpay } from '../config/razorpay.js';
import { calculateRevenueShares } from '../services/revenueService.js';
import { calculateHousePoints } from '../services/housePointsService.js';
import bcrypt from 'bcryptjs';

export const getAdminStalls = async (req, res, next) => {
    try {
        let query = supabase
            .from('stalls')
            .select(`
                *,
                games(
                    id, name, description, is_active, created_at,
                    tiers(id, name, tries, price_paise, description, is_active)
                )
            `)
            .order('created_at', { ascending: false });

        if (req.admin.role === 'stall_owner') {
            query = query.eq('id', req.admin.stall_id);
        }

        const { data: stalls, error } = await query;

        if (error) throw error;
        res.json(stalls);
    } catch (err) {
        next(err);
    }
};

export const createStall = async (req, res, next) => {
    try {
        if (req.admin.role !== 'superadmin') {
            return res.status(403).json({ error: 'Only superadmins can create stalls.' });
        }

        // Whitelist only safe fields — never trust raw req.body to prevent injecting is_active, id, etc.
        const { name, description, owner_name, owner_contact } = req.body;
        const { data, error } = await supabase
            .from('stalls')
            .insert({ name, description, owner_name, owner_contact })
            .select()
            .single();

        if (error) throw error;
        clearStallCache();
        res.json(data);
    } catch (err) {
        next(err);
    }
};

export const updateStall = async (req, res, next) => {
    try {
        if (req.admin.role === 'stall_owner') {
            return res.status(403).json({ error: 'Stall owners cannot modify stalls.' });
        }
        // Only superadmin can toggle stall active status
        if (req.admin.role === 'admin' && 'is_active' in req.body) {
            return res.status(403).json({ error: 'Admins cannot enable or disable stalls. Only superadmins can.' });
        }

        const { stall_id } = req.params;
        const updates = req.body; // validated by zod

        const { data, error } = await supabase
            .from('stalls')
            .update(updates)
            .eq('id', stall_id)
            .select()
            .single();

        if (error) throw error;
        clearStallCache();
        res.json(data);
    } catch (err) {
        next(err);
    }
};

export const deleteStall = async (req, res, next) => {
    return res.status(403).json({ error: 'Stalls cannot be deleted. Use the disable toggle instead.' });
};

export const getAdminAccounts = async (req, res, next) => {
    try {
        if (req.admin.role !== 'superadmin') {
            return res.status(403).json({ error: 'Forbidden.' });
        }
        const { data, error } = await supabase
            .from('admins')
            .select('id, email, role, stall_id, created_at')
            .neq('role', 'superadmin') // Don't list superadmin itself
            .order('created_at', { ascending: false });
        if (error) throw error;
        res.json(data);
    } catch (err) {
        next(err);
    }
};

export const deleteAdmin = async (req, res, next) => {
    try {
        if (req.admin.role !== 'superadmin') {
            return res.status(403).json({ error: 'Only superadmins can delete admin accounts.' });
        }
        const { admin_id } = req.params;
        // Prevent superadmin from deleting themselves
        if (admin_id === req.admin.sub) {
            return res.status(400).json({ error: 'You cannot delete your own account.' });
        }
        const { error } = await supabase.from('admins').delete().eq('id', admin_id);
        if (error) throw error;
        res.json({ message: 'Admin account deleted successfully.' });
    } catch (err) {
        next(err);
    }
};

export const createAdmin = async (req, res, next) => {
    try {
        if (req.admin.role !== 'superadmin') {
            return res.status(403).json({ error: 'Only superadmins can create admin accounts.' });
        }

        const { email, password } = req.body;

        const { data: existing } = await supabase
            .from('admins')
            .select('id')
            .eq('email', email)
            .maybeSingle();

        if (existing) {
            return res.status(409).json({ error: `An account for '${email}' already exists.` });
        }

        const password_hash = await bcrypt.hash(password, 12);

        const { data: newAdmin, error: insertError } = await supabase
            .from('admins')
            .insert({ email, password_hash, role: 'admin' })
            .select('id, email, role')
            .single();

        if (insertError) throw insertError;

        res.status(201).json({ message: `Admin account created for ${email}`, admin: newAdmin });
    } catch (err) {
        next(err);
    }
};

export const createStallOwner = async (req, res, next) => {
    try {
        if (req.admin.role !== 'superadmin') {
            return res.status(403).json({ error: 'Only superadmins can create stall owner accounts.' });
        }

        const { email, password, stall_id } = req.body;

        // Verify the stall exists
        const { data: stall, error: stallError } = await supabase
            .from('stalls')
            .select('id, name')
            .eq('id', stall_id)
            .maybeSingle();

        if (stallError || !stall) {
            return res.status(404).json({ error: 'Stall not found.' });
        }

        // Check if admin account already exists for this email
        const { data: existing } = await supabase
            .from('admins')
            .select('id')
            .eq('email', email)
            .maybeSingle();

        if (existing) {
            return res.status(409).json({ error: `An account for '${email}' already exists.` });
        }

        const password_hash = await bcrypt.hash(password, 12);

        const { data: newOwner, error: insertError } = await supabase
            .from('admins')
            .insert({ email, password_hash, role: 'stall_owner', stall_id })
            .select('id, email, role, stall_id')
            .single();

        if (insertError) throw insertError;

        res.status(201).json({
            message: `Stall owner account created for ${stall.name}`,
            owner: newOwner
        });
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
        stalls(name), games(name), tiers(name),
        profiles:students!student_ref_id(name, student_id),
        payments(razorpay_payment_id)
      `, { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(start, start + limit - 1);

        if (req.query.status) {
            query = query.eq('status', req.query.status);
        }

        // Force filter by stall_id if the user is a stall_owner
        if (req.admin.role === 'stall_owner') {
            query = query.eq('stall_id', req.admin.stall_id);
        } else if (req.query.stall_id) {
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
        const isStallOwner = req.admin.role === 'stall_owner';

        let query = supabase
            .from('orders')
            .select(`
                id,
                stall_id,
                game_id,
                tier_id,
                stalls ( name ),
                games ( name ),
                tiers ( name ),
                payments ( amount_paise )
            `)
            .eq('status', 'paid'); // Only count successfully paid orders

        // Stall owner: filter at database level on orders.stall_id (correct PostgREST syntax)
        if (isStallOwner) {
            query = query.eq('stall_id', req.admin.stall_id);
        }

        const { data: orders, error } = await query;
        if (error) throw error;

        let totalCollected = 0;
        const stallMap = new Map();

        orders.forEach(order => {
            // Each paid order has exactly one payment entry
            const payment = order.payments?.[0];
            const amount = payment?.amount_paise || 0;

            if (!amount || !order.stalls) return;

            totalCollected += amount;

            const stallId = order.stall_id;
            const stallName = order.stalls.name || 'Unknown Stall';
            const gameId = order.game_id;
            const gameName = order.games?.name || 'Unknown Game';
            const tierId = order.tier_id;
            const tierName = order.tiers?.name || 'Unknown Tier';

            // Get or create stall entry
            if (!stallMap.has(stallId)) {
                stallMap.set(stallId, {
                    stall_id: stallId,
                    stall_name: stallName,
                    total_paise: 0,
                    transaction_count: 0,
                    games: new Map()
                });
            }
            const stallData = stallMap.get(stallId);
            stallData.total_paise += amount;
            stallData.transaction_count += 1;

            // Get or create game entry
            if (!stallData.games.has(gameId)) {
                stallData.games.set(gameId, {
                    game_id: gameId,
                    game_name: gameName,
                    total_paise: 0,
                    transaction_count: 0,
                    tiers: new Map()
                });
            }
            const gameData = stallData.games.get(gameId);
            gameData.total_paise += amount;
            gameData.transaction_count += 1;

            // Get or create tier entry
            if (!gameData.tiers.has(tierId)) {
                gameData.tiers.set(tierId, {
                    tier_id: tierId,
                    tier_name: tierName,
                    total_paise: 0,
                    transaction_count: 0
                });
            }
            const tierData = gameData.tiers.get(tierId);
            tierData.total_paise += amount;
            tierData.transaction_count += 1;
        });

        // Convert Maps to Arrays for JSON response
        const formattedStalls = Array.from(stallMap.values()).map(stall => ({
            ...stall,
            games: Array.from(stall.games.values()).map(game => ({
                ...game,
                tiers: Array.from(game.tiers.values())
            }))
        }));

        res.json({
            total_collected_paise: totalCollected,
            per_stall: formattedStalls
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

export const getHouseConfig = async (req, res, next) => {
    try {
        const { data, error } = await supabase
            .from('house_config')
            .select('*')
            .order('house_index');
        if (error) throw error;
        res.json(data);
    } catch (err) {
        next(err);
    }
};

export const updateHouseConfig = async (req, res, next) => {
    try {
        if (req.admin.role !== 'superadmin') {
            return res.status(403).json({ error: 'Only superadmins can rename houses.' });
        }
        // Expect houses: [{ house_index, name, emoji }]
        const { houses } = req.body;
        if (!Array.isArray(houses) || houses.length !== 4) {
            return res.status(400).json({ error: 'Provide exactly 4 house entries.' });
        }

        for (const h of houses) {
            const { error } = await supabase
                .from('house_config')
                .update({ name: h.name, updated_at: new Date().toISOString() })
                .eq('house_index', h.house_index);
            if (error) throw error;
        }

        res.json({ message: 'House names updated successfully.' });
    } catch (err) {
        next(err);
    }
};

export const forceVerifyPayment = async (req, res, next) => {
    try {
        const { order_id } = req.params;

        const { data: order, error: orderError } = await supabase
            .from('orders')
            .select('*')
            .eq('id', order_id)
            .maybeSingle();

        if (orderError || !order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        // Stall owner scope check — they can only sync their own stall's orders
        if (req.admin.role === 'stall_owner' && order.stall_id !== req.admin.stall_id) {
            return res.status(403).json({ error: 'You can only sync orders from your own stall.' });
        }

        if (order.status === 'paid') {
            return res.status(400).json({ error: 'Order is already marked as paid' });
        }

        if (!order.razorpay_order_id) {
            return res.status(400).json({ error: 'Order does not have a Razorpay Order ID to check.' });
        }

        const payments = await razorpay.orders.fetchPayments(order.razorpay_order_id);
        const capturedPayment = payments.items.find(p => p.status === 'captured');

        if (!capturedPayment) {
            return res.status(400).json({
                error: 'No successful payment found on Razorpay for this order.',
                razorpay_latest_status: payments.items.length > 0 ? payments.items[0].status : 'none'
            });
        }

        const { organizerSharePaise, stallOwnerSharePaise } = calculateRevenueShares(order.amount_paise);
        const points = calculateHousePoints(order.amount_paise);

        const { error: rpcError } = await supabase.rpc('verify_payment_transaction', {
            p_order_id: order.id,
            p_razorpay_payment_id: capturedPayment.id,
            p_razorpay_signature: 'manual_admin_sync',
            p_amount_paise: order.amount_paise,
            p_stall_owner_share_paise: stallOwnerSharePaise,
            p_organizer_share_paise: organizerSharePaise,
            p_house: order.house,
            p_house_points: points
        });

        if (rpcError) throw rpcError;

        res.json({ success: true, message: 'Order manually synced from Razorpay.' });
    } catch (err) {
        next(err);
    }
};

// -------------------------------------------------------------
// GAME MANAGEMENT
// -------------------------------------------------------------

export const createGame = async (req, res, next) => {
    try {
        if (req.admin.role === 'stall_owner') {
            return res.status(403).json({ error: 'Stall owners cannot create new games.' });
        }
        const { stall_id, name, description } = req.body;
        const { data, error } = await supabase
            .from('games')
            .insert({ stall_id, name, description })
            .select()
            .single();

        if (error) throw error;
        clearStallCache();
        res.status(201).json(data);
    } catch (err) {
        next(err);
    }
};

export const updateGame = async (req, res, next) => {
    try {
        if (req.admin.role === 'stall_owner') {
            return res.status(403).json({ error: 'Stall owners cannot modify games.' });
        }
        const { game_id } = req.params;
        const updates = req.body; // already validated by zod

        const { data, error } = await supabase
            .from('games')
            .update(updates)
            .eq('id', game_id)
            .select()
            .single();

        if (error) throw error;
        clearStallCache();
        res.json(data);
    } catch (err) {
        next(err);
    }
};

export const deleteGame = async (req, res, next) => {
    return res.status(403).json({ error: 'Games cannot be deleted. Use the disable toggle instead.' });
};

// -------------------------------------------------------------
// TIER MANAGEMENT
// -------------------------------------------------------------

export const createTier = async (req, res, next) => {
    try {
        if (req.admin.role === 'stall_owner') {
            return res.status(403).json({ error: 'Stall owners cannot create new tiers.' });
        }
        const { game_id, name, tries, price_paise, description } = req.body;
        const { data, error } = await supabase
            .from('tiers')
            .insert({ game_id, name, tries, price_paise, description })
            .select()
            .single();

        if (error) throw error;
        clearStallCache();
        res.status(201).json(data);
    } catch (err) {
        next(err);
    }
};

export const updateTier = async (req, res, next) => {
    try {
        if (req.admin.role === 'stall_owner') {
            return res.status(403).json({ error: 'Stall owners cannot modify tiers.' });
        }
        const { tier_id } = req.params;
        const updates = req.body; // validated by zod

        const { data, error } = await supabase
            .from('tiers')
            .update(updates)
            .eq('id', tier_id)
            .select()
            .single();

        if (error) throw error;
        clearStallCache();
        res.json(data);
    } catch (err) {
        next(err);
    }
};

export const deleteTier = async (req, res, next) => {
    return res.status(403).json({ error: 'Tiers cannot be deleted. Use the disable toggle instead.' });
};
