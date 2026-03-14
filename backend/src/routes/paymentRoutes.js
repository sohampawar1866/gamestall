import express from 'express';
import { createOrder, verifyPayment, getMyHistory } from '../controllers/paymentController.js';
import { validate } from '../middleware/validate.js';
import { paymentSchemas } from '../validators/paymentValidators.js';
import { requireAuth, verifyActiveStudent } from '../middleware/authMiddleware.js';
import { paymentLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Student routes (require authentication)
router.use(requireAuth);

router.post('/create-order', paymentLimiter, verifyActiveStudent, validate(paymentSchemas.createOrder), createOrder);
router.post('/verify', paymentLimiter, verifyActiveStudent, validate(paymentSchemas.verifyPayment), verifyPayment);
router.get('/my-history', validate(paymentSchemas.getMyHistory), getMyHistory);

export default router;
