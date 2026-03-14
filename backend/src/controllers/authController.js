import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { supabase } from '../config/supabase.js';

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export const googleLogin = async (req, res, next) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({ error: 'Google credential is required' });
        }

        // Verify the Google ID Token
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { email, name } = payload;

        // Check if student exists
        const { data: existingUser, error: checkError } = await supabase
            .from('students')
            .select('id, email, student_id, id_type, house, name')
            .eq('email', email)
            .maybeSingle();

        if (checkError) throw new Error(checkError.message);

        let student = existingUser;

        // Auto-signup logic for new users
        if (!student) {
            const isIIITN = email.endsWith('@iiitn.ac.in');
            const id_type = isIIITN ? 'BTID' : 'GAMEID';

            let student_id;
            if (isIIITN) {
                student_id = email.split('@')[0].toUpperCase();
            } else {
                // Guarantee a unique GAMEID by checking against the database
                let isUnique = false;
                while (!isUnique) {
                    const candidate_id = 'GAMEID-' + Math.random().toString(36).substring(2, 8).toUpperCase();

                    const { data: existingHost } = await supabase
                        .from('students')
                        .select('student_id')
                        .eq('student_id', candidate_id)
                        .maybeSingle();

                    if (!existingHost) {
                        student_id = candidate_id;
                        isUnique = true;
                    }
                }
            }

            const house = Math.floor(Math.random() * 4); // 0, 1, 2, 3

            const { data: newUser, error: insertError } = await supabase
                .from('students')
                .insert({
                    name,
                    email,
                    student_id,
                    id_type,
                    house
                })
                .select('id, name, email, student_id, id_type, house')
                .single();

            if (insertError) {
                throw new Error(insertError.message);
            }
            student = newUser;
        }

        // Generate our own local session JWT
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

        res.status(200).json({ token, student });
    } catch (error) {
        console.error("Google Auth Error:", error);
        res.status(401).json({ error: 'Invalid Google Identity Token' });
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
            .select('id, email, password_hash, role, stall_id')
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
                role: admin.role,
                stall_id: admin.stall_id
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
