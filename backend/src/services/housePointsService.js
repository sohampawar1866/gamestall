import { supabase } from '../config/supabase.js';
import { env } from '../config/env.js';

export const awardHousePoints = async (house, amountPaise) => {
    const points = Math.floor(amountPaise / 100 * env.POINTS_PER_100_PAISE);

    if (points <= 0) return 0;

    // Use the RPC function for atomic increment
    const { error } = await supabase.rpc('award_house_points', {
        p_house: house,
        p_points: points,
    });

    if (error) {
        console.error(`Failed to award ${points} points to house ${house}:`, error);
        throw new Error('Failed to award house points');
    }

    return points;
};
