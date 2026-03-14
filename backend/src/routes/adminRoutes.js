import express from 'express';
import { getAdminStalls, createStall, getTransactions, getRevenueReport, getHouseLeaderboard, forceVerifyPayment } from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public leaderboard
router.get('/house-points', getHouseLeaderboard);

// Admin-only routes
router.use(requireAdmin);

router.get('/stalls', getAdminStalls);
router.post('/stalls', createStall);
router.get('/transactions', getTransactions);
router.get('/revenue', getRevenueReport);
router.post('/force-verify/:order_id', forceVerifyPayment);

export default router;
