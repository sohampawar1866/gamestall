import { z } from 'zod';

export const authSchemas = {
    googleLogin: z.object({
        body: z.object({
            credential: z.string().min(1, 'Google credential token is required')
        }),
        query: z.object({}),
        params: z.object({})
    }),

    adminLogin: z.object({
        body: z.object({
            email: z.string().email('Invalid email address'),
            password: z.string().min(6, 'Password must be at least 6 characters')
        }),
        query: z.object({}),
        params: z.object({})
    })
};
