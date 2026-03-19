import crypto from 'crypto';
import { supabase } from '../config/supabase.js';
import { razorpay } from '../config/razorpay.js';
import { createRazorpayOrder, verifyRazorpaySignature } from '../services/paymentService.js';
import { calculateHousePoints } from '../services/housePointsService.js';
import { calculateRevenueShares } from '../services/revenueService.js';
import { env } from '../config/env.js';

export const createOrder = async (req, res, next) => {
    try {
        const { tier_id, idempotency_key } = req.body;
        const student = req.user; // from authMiddlware

        if (!tier_id || !idempotency_key) {
            return res.status(400).json({ error: 'tier_id and idempotency_key are required' });
        }

        // 1. Look up tier, game, and stall to ensure entire hierarchy is active
        const { data: tier, error: tierError } = await supabase
            .from('tiers')
            .select(`
                price_paise, game_id, is_active,
                games ( stall_id, is_active, stalls ( is_active ) )
            `)
            .eq('id', tier_id)
            .single();

        if (tierError || !tier || !tier.is_active) {
            return res.status(400).json({ error: 'Invalid or inactive tier' });
        }
        if (!tier.games || !tier.games.is_active) {
            return res.status(400).json({ error: 'Game is currently inactive' });
        }
        if (!tier.games.stalls || !tier.games.stalls.is_active) {
            return res.status(400).json({ error: 'Stall is currently inactive' });
        }
        
        const game = { stall_id: tier.games.stall_id };

        // 2. Check idempotency key in orders
        const { data: existingOrder, error: existingError } = await supabase
            .from('orders')
            .select('*')
            .eq('idempotency_key', idempotency_key)
            .maybeSingle();

        if (existingError) {
            return res.status(500).json({ error: 'Database check failed' });
        }

        if (existingOrder) {
            if (existingOrder.status === 'paid') {
                return res.status(409).json({ error: 'Already paid' });
            }
            if (existingOrder.status === 'created') {
                // Return existing order
                return res.json({
                    razorpay_order_id: existingOrder.razorpay_order_id,
                    amount_paise: existingOrder.amount_paise,
                    currency: 'INR'
                });
            }
        }

        // 3. Call Razorpay to create order
        const rzpOrder = await createRazorpayOrder(tier.price_paise, idempotency_key);

        // 4. Insert into orders table
        const { error: insertError } = await supabase
            .from('orders')
            .insert({
                razorpay_order_id: rzpOrder.id,
                student_ref_id: student.sub,
                student_id_str: student.student_id,
                tier_id,
                game_id: tier.game_id,
                stall_id: game.stall_id,
                amount_paise: tier.price_paise,
                house: student.house,
                status: 'created',
                idempotency_key
            });

        if (insertError) {
            console.error('Insert error:', insertError);
            throw new Error('Failed to create order records');
        }

        res.json({
            razorpay_order_id: rzpOrder.id,
            amount_paise: tier.price_paise,
            currency: 'INR'
        });
    } catch (error) {
        next(error);
    }
};

export const verifyPayment = async (req, res, next) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const student = req.user;

        // 1. Find Order
        const { data: order, error: orderError } = await supabase
            .from('orders')
            .select('*, tiers(name, tries), games(name), stalls(name)')
            .eq('razorpay_order_id', razorpay_order_id)
            .eq('student_ref_id', student.sub) // security check
            .single();

        if (orderError || !order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        // 2. Check status (Idempotency)
        if (order.status === 'paid') {
            const points = calculateHousePoints(order.amount_paise);
            return res.json({
                success: true,
                message: 'Payment already processed idempotently',
                payment_id: order.id,
                receipt: {
                    game_name: order.games?.name || 'Deleted Game',
                    stall_name: order.stalls?.name || 'Deleted Stall',
                    tier_name: order.tiers?.name || 'Deleted Tier',
                    tries: order.tiers?.tries || 0,
                    amount_paid: `₹${order.amount_paise / 100}`,
                    house_points_awarded: points,
                    transaction_id: razorpay_payment_id
                }
            });
        }

        // 3. Verify Razorpay Signature
        const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);

        if (!isValid) {
            // Mark as failed
            await supabase.from('orders').update({ status: 'failed' }).eq('id', order.id);
            return res.status(400).json({ error: 'Invalid payment signature' });
        }

        // 4. Calculate shares and points
        const { organizerSharePaise, stallOwnerSharePaise } = calculateRevenueShares(order.amount_paise);

        // Calculate points (awarded atomically via RPC below)
        const points = calculateHousePoints(order.amount_paise);

        // 5. Update DB in a simulated transaction
        // Using atomic RPC instead of sequential queries to ensure robust data integrity
        const { data: paymentId, error: paymentError } = await supabase.rpc('verify_payment_transaction', {
            p_order_id: order.id,
            p_razorpay_payment_id: razorpay_payment_id,
            p_razorpay_signature: razorpay_signature,
            p_amount_paise: order.amount_paise,
            p_stall_owner_share_paise: stallOwnerSharePaise,
            p_organizer_share_paise: organizerSharePaise,
            p_house: order.house,
            p_house_points: points
        });

        if (paymentError) throw new Error('Payment transaction failed: ' + paymentError.message);

        // Return receipt data
        res.json({
            success: true,
            payment_id: paymentId,
            receipt: {
                game_name: order.games?.name || 'Deleted Game',
                stall_name: order.stalls?.name || 'Deleted Stall',
                tier_name: order.tiers?.name || 'Deleted Tier',
                tries: order.tiers?.tries || 0,
                amount_paid: `₹${order.amount_paise / 100}`,
                house_points_awarded: points,
                transaction_id: razorpay_payment_id
            }
        });

    } catch (error) {
        next(error);
    }
};

export const getMyHistory = async (req, res, next) => {
    try {
        const student = req.user;

        const { data: orders, error } = await supabase
            .from('orders')
            .select(`
        id, amount_paise, status, created_at,
        games(name), stalls(name), tiers(name)
      `)
            .eq('student_ref_id', student.sub)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);

        const formatted = orders.map(o => ({
            id: o.id,
            game_name: o.games?.name,
            stall_name: o.stalls?.name,
            tier_name: o.tiers?.name,
            amount_paise: o.amount_paise,
            status: o.status,
            created_at: o.created_at
        }));

        const { data: paymentsData, error: paymentsError } = await supabase
            .from('payments')
            .select('house_points_awarded, orders!inner(student_ref_id, status)')
            .eq('orders.student_ref_id', student.sub)
            .eq('orders.status', 'paid') // Only count points from successfully paid orders

        if (paymentsError) throw new Error(paymentsError.message);

        // Sum up total points from valid paid payments
        const total_points_contributed = paymentsData.reduce((sum, p) => sum + (p.house_points_awarded || 0), 0);

        res.json({
            total_points_contributed,
            history: formatted
        });
    } catch (error) {
        next(error);
    }
};

export const checkOrderStatus = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        const student = req.user;

        const { data: order, error: orderError } = await supabase
            .from('orders')
            .select('*, tiers(name, tries), games(name), stalls(name)')
            .eq('razorpay_order_id', orderId)
            .eq('student_ref_id', student.sub)
            .single();

        if (orderError || !order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        if (order.status === 'paid') {
            const { data: payment } = await supabase
                .from('payments')
                .select('*')
                .eq('order_id', order.id)
                .single();

            return res.json({
                status: 'paid',
                receipt: {
                    game_name: order.games?.name || 'Deleted Game',
                    stall_name: order.stalls?.name || 'Deleted Stall',
                    tier_name: order.tiers?.name || 'Deleted Tier',
                    tries: order.tiers?.tries || 0,
                    amount_paid: `₹${order.amount_paise / 100}`,
                    house_points_awarded: payment?.house_points_awarded || 0,
                    transaction_id: payment?.razorpay_payment_id || 'N/A'
                }
            });
        }
        
        return res.json({ status: order.status });
    } catch (error) {
        next(error);
    }
};

// Webhook fallback
export const handleRazorpayWebhook = async (req, res, next) => {
    try {
        const secret = env.RAZORPAY_WEBHOOK_SECRET;
        const signature = req.headers['x-razorpay-signature'];

        const expectedSignature = crypto.createHmac('sha256', secret)
            .update(req.body) // req.body is now a Buffer from express.raw()
            .digest('hex');

        if (expectedSignature !== signature) {
            return res.status(400).send('Invalid webhook signature');
        }

        const payloadStr = req.body.toString('utf8');
        const { event, payload } = JSON.parse(payloadStr);

        const paymentEntity = payload?.payment?.entity;

        if (!paymentEntity) {
            return res.status(400).send('Invalid webhook payload structure');
        }

        if (event === 'payment.captured' || event === 'payment.authorized') {
            const orderId = paymentEntity.order_id;

            const { data: order, error: lookupError } = await supabase
                .from('orders')
                .select('*')
                .eq('razorpay_order_id', orderId)
                .maybeSingle();

            if (lookupError) {
                console.error('Webhook DB Lookup Error:', lookupError);
                return res.status(500).send('Database Error');
            }

            if (order && order.status === 'created') {
                // Perform fallback verification and DB updates
                const { organizerSharePaise, stallOwnerSharePaise } = calculateRevenueShares(order.amount_paise);
                const points = calculateHousePoints(order.amount_paise);

                const { error: paymentError } = await supabase.rpc('verify_payment_transaction', {
                    p_order_id: order.id,
                    p_razorpay_payment_id: paymentEntity.id,
                    p_razorpay_signature: 'webhook_fallback',
                    p_amount_paise: order.amount_paise,
                    p_stall_owner_share_paise: stallOwnerSharePaise,
                    p_organizer_share_paise: organizerSharePaise,
                    p_house: order.house,
                    p_house_points: points
                });

                if (paymentError) console.error('Webhook DB Update Error:', paymentError);
            }
        } else if (event === 'payment.failed') {
            const orderId = paymentEntity.order_id;
            await supabase.from('orders').update({ status: 'failed', updated_at: new Date().toISOString() }).eq('razorpay_order_id', orderId);
        }

        res.json({ status: 'ok' });
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).send('Webhook Error');
    }
};

export const syncOrderStatus = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        const student = req.user;

        const { data: order, error } = await supabase
            .from('orders')
            .select('*')
            .eq('id', orderId)
            .eq('student_ref_id', student.sub)
            .single();

        if (error || !order) return res.status(404).json({ error: 'Order not found' });
        if (order.status !== 'created') return res.json({ status: order.status }); // Already resolved

        // Call Razorpay to get absolute truth
        const payments = await razorpay.orders.fetchPayments(order.razorpay_order_id);
        const captured = payments?.items && payments.items.find((p) => p.status === 'captured');

        if (captured) {
            const { organizerSharePaise, stallOwnerSharePaise } = calculateRevenueShares(order.amount_paise);
            const points = calculateHousePoints(order.amount_paise);

            const { error: paymentError } = await supabase.rpc('verify_payment_transaction', {
                p_order_id: order.id,
                p_razorpay_payment_id: captured.id,
                p_razorpay_signature: 'auto_sync',
                p_amount_paise: order.amount_paise,
                p_stall_owner_share_paise: stallOwnerSharePaise,
                p_organizer_share_paise: organizerSharePaise,
                p_house: order.house,
                p_house_points: points
            });
            if (paymentError) throw paymentError;
            return res.json({ status: 'paid' });
        } else {
            // Identify if timeout has occurred (15 mins)
            const ageMins = (new Date() - new Date(order.created_at)) / 60000;
            if (ageMins > 15) {
                await supabase.from('orders').update({status: 'failed'}).eq('id', order.id);
                return res.json({ status: 'failed' });
            }
            return res.json({ status: 'created' });
        }
    } catch (e) {
        next(e);
    }
};

export const getReceipt = async (req, res, next) => {
    try {
        const { id } = req.params;
        const student = req.user;

        const { data: order, error } = await supabase
            .from('orders')
            .select('*, tiers(name, tries), games(name), stalls(name), payments(razorpay_payment_id, house_points_awarded)')
            .eq('id', id)
            .eq('student_ref_id', student.sub)
            .single();

        if (error || !order) return res.status(404).json({ error: 'Order not found' });
        if (order.status !== 'paid' && order.status !== 'captured') {
            return res.status(400).json({ error: 'Order is not fully paid yet' });
        }

        const payment = Array.isArray(order.payments) ? order.payments[0] : order.payments;

        res.json({
            game_name: order.games?.name || 'Deleted Game',
            stall_name: order.stalls?.name || 'Deleted Stall',
            tier_name: order.tiers?.name || 'Deleted Tier',
            tries: order.tiers?.tries || 0,
            amount_paid: `₹${order.amount_paise / 100}`,
            house_points_awarded: payment?.house_points_awarded || calculateHousePoints(order.amount_paise),
            transaction_id: payment?.razorpay_payment_id || 'N/A'
        });
    } catch (e) {
        next(e);
    }
};
