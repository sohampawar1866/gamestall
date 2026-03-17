import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const requireAdmin = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Admin authentication required' });
        }

        const token = authHeader.split(' ')[1];

        // Use ADMIN_JWT_SECRET
        const decoded = jwt.verify(token, env.ADMIN_JWT_SECRET);

        // Check if role is admin, superadmin, or stall_owner
        if (decoded.role !== 'admin' && decoded.role !== 'superadmin' && decoded.role !== 'stall_owner') {
            return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
        }

        req.admin = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Admin session expired' });
        }
        console.error(`[${new Date().toISOString()}] Admin Auth error: ${error.message}`);
        return res.status(401).json({ error: 'Invalid or expired admin token' });
    }
};
