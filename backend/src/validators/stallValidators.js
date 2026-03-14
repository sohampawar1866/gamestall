import { z } from 'zod';

export const stallSchemas = {
    getStall: z.object({
        body: z.object({}),
        query: z.object({}),
        params: z.object({
            id: z.string().uuid('Invalid stall ID format')
        })
    }),

    // GET /api/stalls doesn't expect body, query, or params
    getAllStalls: z.object({
        body: z.object({}),
        query: z.object({}),
        params: z.object({})
    })
};
