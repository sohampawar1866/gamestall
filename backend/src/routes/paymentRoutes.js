import express from 'express';
import { createOrder, verifyPayment, getMyHistory, checkOrderStatus } from '../controllers/paymentController.js';
import { validate } from '../middleware/validate.js';
import { paymentSchemas } from '../validators/paymentValidators.js';
import { requireAuth, verifyActiveStudent } from '../middleware/authMiddleware.js';

const router = express.Router();

// Student routes (require authentication)
router.use(requireAuth);

router.post('/create-order', verifyActiveStudent, validate(paymentSchemas.createOrder), createOrder);
router.post('/verify', verifyActiveStudent, validate(paymentSchemas.verifyPayment), verifyPayment);
router.get('/status/:orderId', verifyActiveStudent, checkOrderStatus);
router.get('/my-history', validate(paymentSchemas.getMyHistory), getMyHistory);

export default router;
