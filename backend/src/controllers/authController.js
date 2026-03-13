import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { supabase } from '../config/supabase.js';

export const studentLogin = async (req, res, next) => {
    try {
        const { student_id, password } = req.body;

        if (!student_id || !password) {
            return res.status(400).json({ error: 'student_id and password are required' });
        }

        // Lookup student in local database
        const { data: student, error } = await supabase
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

export const studentSignup = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required' });
        }

        // Check if email already exists
        const { data: existingUser } = await supabase
            .from('students')
            .select('id')
            .eq('email', email)
            .single();

        // Single returns error PGRST116 if no rows found. If existingUser is truthy, it exists.
        if (existingUser) {
            return res.status(409).json({ error: 'Email already registered' });
        }

        const isIIITN = email.endsWith('@iiitn.ac.in');
        const id_type = isIIITN ? 'BTID' : 'ABID';

        let student_id;
        if (isIIITN) {
            student_id = email.split('@')[0].toUpperCase();
        } else {
            student_id = 'ABID-' + Math.random().toString(36).substring(2, 8).toUpperCase();
        }

        const house = Math.floor(Math.random() * 4); // 0, 1, 2, 3
        const password_hash = await bcrypt.hash(password, 10);

        const { data: newUser, error: insertError } = await supabase
            .from('students')
            .insert({
                name,
                email,
                password_hash,
                student_id,
                id_type,
                house
            })
            .select('id, name, email, student_id, id_type, house')
            .single();

        if (insertError) {
            // Check for student_id unique violation
            if (insertError.code === '23505') {
                return res.status(409).json({ error: 'Account already exists' });
            }
            throw new Error(insertError.message);
        }

        const token = jwt.sign(
            {
                sub: newUser.id,
                student_id: newUser.student_id,
                id_type: newUser.id_type,
                house: newUser.house,
                name: newUser.name
            },
            env.JWT_SECRET,
            { expiresIn: env.JWT_EXPIRES_IN }
        );

        res.status(201).json({ token, student: newUser });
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
