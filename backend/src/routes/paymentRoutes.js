import express from 'express';
import { createOrder, verifyPayment, getMyHistory } from '../controllers/paymentController.js';
import { requireAuth, verifyActiveStudent } from '../middleware/authMiddleware.js';
import { paymentLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Student routes (require authentication)
router.use(requireAuth);

router.post('/create-order', paymentLimiter, verifyActiveStudent, createOrder);
router.post('/verify', paymentLimiter, verifyActiveStudent, verifyPayment);
router.get('/my-history', getMyHistory);

export default router;
