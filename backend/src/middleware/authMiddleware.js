import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { supabase } from '../config/supabase.js';

export const requireAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, env.JWT_SECRET);

        // Attach decoded user info to request
        // decoded contains: sub (id), student_id, id_type, house, name
        req.user = decoded;

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Session expired' });
        }
        console.error(`[${new Date().toISOString()}] Auth error: ${error.message}`);
        return res.status(401).json({ error: 'Invalid token' });
    }
};

// Optional: specific middleware to re-verify against DB for high-security actions
export const verifyActiveStudent = async (req, res, next) => {
    try {
        if (!req.user || !req.user.sub) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        // Read-only query to DB to ensure user still exists
        const { data: student, error } = await supabase
            .from('students')
            .select('id, house, name, student_id, id_type')
            .eq('id', req.user.sub)
            .single();

        if (error || !student) {
            return res.status(401).json({ error: 'User not found in system' });
        }

        req.student = student;
        next();
    } catch (err) {
        res.status(500).json({ error: 'Failed to verify student status' });
    }
};

