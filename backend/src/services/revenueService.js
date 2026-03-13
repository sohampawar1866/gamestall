import { env } from '../config/env.js';

export const calculateRevenueShares = (amountPaise) => {
    const organizerSharePaise = Math.floor((amountPaise * env.ORGANIZER_SHARE_PERCENT) / 100);
    const stallOwnerSharePaise = amountPaise - organizerSharePaise;

    return { organizerSharePaise, stallOwnerSharePaise };
};
