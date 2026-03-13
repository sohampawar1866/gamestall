import crypto from 'crypto';
import { razorpay } from '../config/razorpay.js';
import { env } from '../config/env.js';

export const createRazorpayOrder = async (amountPaise, receiptId) => {
    const options = {
        amount: amountPaise,
        currency: 'INR',
        receipt: receiptId.substring(0, 40), // Razorpay receipt max length is 40
    };

    const order = await razorpay.orders.create(options);
    return order;
};

export const verifyRazorpaySignature = (orderId, paymentId, signature) => {
    const body = orderId + '|' + paymentId;

    const expectedSignature = crypto
        .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

    return expectedSignature === signature;
};
