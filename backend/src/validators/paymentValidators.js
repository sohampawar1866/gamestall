import { z } from 'zod';

export const paymentSchemas = {
    createOrder: z.object({
        body: z.object({
            tier_id: z.string().uuid('Invalid tier ID format'),
            idempotency_key: z.string().min(10, 'Idempotency key is required')
        }),
        query: z.object({}),
        params: z.object({})
    }),

    verifyPayment: z.object({
        body: z.object({
            razorpay_order_id: z.string().min(5, 'Missing razorpay_order_id'),
            razorpay_payment_id: z.string().min(5, 'Missing razorpay_payment_id'),
            razorpay_signature: z.string().min(10, 'Missing razorpay_signature')
        }),
        query: z.object({}),
        params: z.object({})
    }),

    getMyHistory: z.object({
        body: z.object({}),
        query: z.object({}),
        params: z.object({})
    })
};
