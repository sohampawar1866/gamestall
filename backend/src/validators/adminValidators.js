import { z } from 'zod';

export const adminSchemas = {
    getTransactions: z.object({
        body: z.object({}),
        query: z.object({
            page: z.string().regex(/^\d+$/).transform(Number).optional().or(z.literal('')),
            limit: z.string().regex(/^\d+$/).transform(Number).optional().or(z.literal('')),
            status: z.enum(['created', 'paid', 'failed', 'refunded']).optional().or(z.literal('')),
            stall_id: z.string().uuid().optional().or(z.literal(''))
        }).strip(), // Strip unknown query params
        params: z.object({})
    }),

    createStall: z.object({
        body: z.object({
            name: z.string().trim().min(2, 'Stall name must be at least 2 characters'),
            description: z.string().optional(),
            owner_name: z.string().trim().min(2, 'Owner name is required'),
            owner_contact: z.string().trim().optional()
        }),
        query: z.object({}),
        params: z.object({})
    }),

    updateStall: z.object({
        body: z.object({
            name: z.string().trim().min(2, 'Stall name must be at least 2 characters').optional(),
            description: z.string().optional(),
            owner_name: z.string().trim().min(2, 'Owner name is required').optional(),
            owner_contact: z.string().trim().optional(),
            is_active: z.boolean().optional()
        }),
        query: z.object({}),
        params: z.object({ stall_id: z.string().uuid('Invalid stall_id') })
    }),

    forceVerifyPayment: z.object({
        body: z.object({}),
        query: z.object({}),
        params: z.object({
            order_id: z.string().uuid('Invalid order ID')
        })
    }),

    // Reusable empty schema for routes without parameters
    emptyParams: z.object({
        body: z.object({}),
        query: z.object({}),
        params: z.object({})
    }),

    createStallOwner: z.object({
        body: z.object({
            email: z.string().email('Valid email is required'),
            password: z.string().min(8, 'Password must be at least 8 characters'),
            stall_id: z.string().uuid('Valid stall_id is required')
        }),
        query: z.object({}),
        params: z.object({})
    }),

    createAdminAccount: z.object({
        body: z.object({
            email: z.string().email('Valid email is required'),
            password: z.string().min(8, 'Password must be at least 8 characters')
        }),
        query: z.object({}),
        params: z.object({})
    }),

    createGame: z.object({
        body: z.object({
            stall_id: z.string().uuid('Valid stall_id is required'),
            name: z.string().trim().min(2, 'Game name must be at least 2 characters'),
            description: z.string().optional(),
            image_url: z.string().url('Invalid image URL').optional()
        }),
        query: z.object({}),
        params: z.object({})
    }),

    updateGame: z.object({
        body: z.object({
            name: z.string().trim().min(2, 'Game name must be at least 2 characters').optional(),
            description: z.string().optional(),
            image_url: z.string().url('Invalid image URL').optional(),
            is_active: z.boolean().optional()
        }),
        query: z.object({}),
        params: z.object({ game_id: z.string().uuid('Invalid game_id') })
    }),

    createTier: z.object({
        body: z.object({
            game_id: z.string().uuid('Valid game_id is required'),
            name: z.string().trim().min(2, 'Tier name must be at least 2 characters'),
            tries: z.number().int().min(1, 'Tries must be at least 1'),
            price_paise: z.number().int().min(100, 'Price must be at least ₹1 (100 paise)'),
            description: z.string().optional()
        }),
        query: z.object({}),
        params: z.object({})
    }),

    updateTier: z.object({
        body: z.object({
            name: z.string().trim().min(2, 'Tier name must be at least 2 characters').optional(),
            tries: z.number().int().min(1).optional(),
            price_paise: z.number().int().min(100).optional(),
            description: z.string().optional(),
            is_active: z.boolean().optional()
        }),
        query: z.object({}),
        params: z.object({ tier_id: z.string().uuid('Invalid tier_id') })
    }),

    // Factory: generate a validator for a single UUID path param
    idParam: (name) => z.object({
        body: z.object({}),
        query: z.object({}),
        params: z.object({ [name]: z.string().uuid(`Invalid ${name}`) })
    }),

    updateHouseConfig: z.object({
        body: z.object({
            houses: z.array(z.object({
                house_index: z.number().int().min(0).max(3),
                name: z.string().trim().min(1, 'House name cannot be empty').max(30)
            })).length(4, 'Exactly 4 houses required')
        }),
        query: z.object({}),
        params: z.object({})
    })
};
