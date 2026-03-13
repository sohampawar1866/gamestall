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
            // Supabase nested queries filter the child nodes but still return the parent
            // We need to filter out games that were matched but returned empty or null by RLS/filters
            games: stall.games.filter(g => g !== null)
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

        stall.games = stall.games.filter(g => g !== null);

        res.json(stall);
    } catch (error) {
        next(error);
    }
};
// Cache was removed. Function kept empty to prevent breaking admin cache clears.
export const clearStallCache = () => { };
