import { supabase } from '../config/supabase.js';

export const getStalls = async (req, res, next) => {
    try {
        // Fetch active stalls, nested with active games and nested with active tiers
        const { data: stalls, error } = await supabase
            .from('stalls')
            .select(`
        id, name, description, image_url,
        games (
          id, name, description, image_url,
          tiers (
            id, name, tries, price_paise, description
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
                .filter(g => g !== null)
                .map(game => ({
                    ...game,
                    // Also filter inactive tiers within each game
                    tiers: (game.tiers || []).filter(t => t !== null && t.is_active !== false)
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
        id, name, description, image_url,
        games (
          id, name, description, image_url,
          tiers (
            id, name, tries, price_paise, description
          )
        )
      `)
            .eq('id', id)
            .eq('is_active', true)
            .single();

        if (error) {
            return res.status(404).json({ error: 'Stall not found' });
        }

        stall.games = stall.games
            .filter(g => g !== null)
            .map(game => ({
                ...game,
                tiers: (game.tiers || []).filter(t => t !== null && t.is_active !== false)
            }))
            .filter(game => game.tiers.length > 0);

        res.json(stall);
    } catch (error) {
        next(error);
    }
};
// Cache was removed. Function kept empty to prevent breaking admin cache clears.
export const clearStallCache = () => { };
