import { supabase } from '../config/supabase.js';

export const getStalls = async (req, res, next) => {
    try {
        // Fetch active stalls, nested with active games and nested with active tiers
        const { data: stalls, error } = await supabase
            .from('stalls')
            .select(`
        id, name, description,
        games (
          id, name, description, is_active,
          tiers (
            id, name, tries, price_paise, description, is_active
          )
        )
      `)
            .eq('is_active', true)
            .eq('games.is_active', true)
            .eq('games.tiers.is_active', true);

        if (error) {
            throw new Error(`Supabase Error: ${error.message}`);
        }

        // Filter out games that might be empty or inactive
        const cleanedStalls = stalls.map(stall => ({
            ...stall,
            games: stall.games
                .filter(g => g !== null && g.is_active === true)
                .map(game => ({
                    ...game,
                    // Also filter inactive tiers within each game
                    tiers: (game.tiers || []).filter(t => t !== null && t.is_active === true)
                }))
                .filter(game => game.tiers.length > 0) // Hide games with no active tiers
        }));

        res.json(cleanedStalls);
    } catch (error) {
        next(error);
    }
};

export const getStallById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const { data: stall, error } = await supabase
            .from('stalls')
            .select(`
        id, name, description,
        games (
          id, name, description, is_active,
          tiers (
            id, name, tries, price_paise, description, is_active
          )
        )
      `)
            .eq('id', id)
            .eq('is_active', true)
            .maybeSingle();

        if (error) {
            return res.status(404).json({ error: 'Stall not found' });
        }

        stall.games = stall.games
            .filter(g => g !== null && g.is_active === true)
            .map(game => ({
                ...game,
                tiers: (game.tiers || []).filter(t => t !== null && t.is_active === true)
            }))
            .filter(game => game.tiers.length > 0);

        res.json(stall);
    } catch (error) {
        next(error);
    }
};

export const getHouseRankings = async (req, res, next) => {
    try {
        const { houseId } = req.params;
        const houseIndex = parseInt(houseId, 10);

        if (isNaN(houseIndex) || houseIndex < 0 || houseIndex > 3) {
            return res.status(400).json({ error: 'Invalid house ID' });
        }

        // Fetch payments joined with orders, filtering by house.
        // We select the student_id_str (from orders) or student details if possible.
        // Since orders has student_ref_id, we can fetch student details if needed, 
        // but orders also has student_id_str (BTID/GAMEID).
        const { data: orders, error } = await supabase
            .from('orders')
            .select(`
                student_ref_id,
                students ( name ),
                payments ( house_points_awarded )
            `)
            .eq('house', houseIndex)
            .eq('status', 'paid');
            
        if (error) throw new Error(error.message);

        // Aggregate points per student
        const studentPoints = {};

        orders.forEach(order => {
           if (order.payments && order.payments.length > 0) {
               // sum points across all payments for this order (usually 1 payment per order)
               const points = order.payments.reduce((sum, p) => sum + (p.house_points_awarded || 0), 0);
               const studentId = order.student_ref_id;
               const studentName = order.students?.name || 'Unknown Student';

               if (!studentPoints[studentId]) {
                   studentPoints[studentId] = {
                       student_ref_id: studentId,
                       name: studentName,
                       total_points: 0
                   };
               }
               studentPoints[studentId].total_points += points;
           }
        });

        // Convert dict to array, sort descending, grab top 20
        const rankings = Object.values(studentPoints)
            .sort((a, b) => b.total_points - a.total_points)
            .slice(0, 20);

        res.json(rankings);
    } catch (error) {
        next(error);
    }
}

// Cache was removed. Function kept empty to prevent breaking admin cache clears.
export const clearStallCache = () => { };
