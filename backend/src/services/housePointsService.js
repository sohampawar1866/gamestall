import { env } from '../config/env.js';

export const calculateHousePoints = (amountPaise) => {
    const points = Math.floor((amountPaise / 100) * env.POINTS_PER_100_PAISE);
    return points > 0 ? points : 0;
};
