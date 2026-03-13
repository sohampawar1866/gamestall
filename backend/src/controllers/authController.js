import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { supabase, mainSupabase } from '../config/supabase.js';

export const studentLogin = async (req, res, next) => {
    try {
        const { student_id, password } = req.body;

        if (!student_id || !password) {
            return res.status(400).json({ error: 'student_id and password are required' });
        }

        // Lookup student in main database
        const { data: student, error } = await mainSupabase
            .from('students')
            .select('id, email, password_hash, student_id, id_type, house, name')
            .eq('student_id', student_id)
            .single();

        if (error || !student) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, student.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                sub: student.id,
                student_id: student.student_id,
                id_type: student.id_type,
                house: student.house,
                name: student.name
            },
            env.JWT_SECRET,
            { expiresIn: env.JWT_EXPIRES_IN }
        );

        // Filter sensitive info
        const { password_hash, ...studentProfile } = student;

        res.json({ token, student: studentProfile });
    } catch (error) {
        next(error);
    }
};

export const adminLogin = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'email and password are required' });
        }

        // Lookup admin in game stalls database
        const { data: admin, error } = await supabase
            .from('admins')
            .select('id, email, password_hash, role')
            .eq('email', email)
            .single();

        if (error || !admin) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, admin.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate Admin JWT
        const token = jwt.sign(
            {
                sub: admin.id,
                email: admin.email,
                role: admin.role
            },
            env.ADMIN_JWT_SECRET,
            { expiresIn: env.JWT_EXPIRES_IN }
        );

        // Filter sensitive info
        const { password_hash, ...adminProfile } = admin;

        res.json({ token, admin: adminProfile });
    } catch (error) {
        next(error);
    }
};

export const logout = (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
};
