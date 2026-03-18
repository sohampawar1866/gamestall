import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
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
            // Guarantee a unique GAMEID for every new user
            let student_id;
            let isUnique = false;
            while (!isUnique) {
                const randomBytes = crypto.randomBytes(4).toString('hex').toUpperCase().substring(0, 6);
                const candidate_id = 'GAMEID-' + randomBytes;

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

            const house = crypto.randomInt(0, 4); // 0, 1, 2, 3

            // Generate a random unusable placeholder hash — Google users never log in with a password
            const unusablePasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);

            const { data: newUser, error: insertError } = await supabase
                .from('students')
                .insert({
                    name,
                    email,
                    student_id,
                    password_hash: unusablePasswordHash,
                    id_type: 'GAMEID',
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
        console.error('Google Auth Error:', error);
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
            .select('id, email, password_hash, role, stall_id')
            .eq('email', email)
            .maybeSingle();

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
