import express from 'express';
import { getAdminStalls, createStall, createAdmin, createStallOwner, getTransactions, getRevenueReport, getHouseLeaderboard, forceVerifyPayment } from '../controllers/adminController.js';
import { validate } from '../middleware/validate.js';
import { adminSchemas } from '../validators/adminValidators.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public leaderboard
router.get('/house-points', validate(adminSchemas.emptyParams), getHouseLeaderboard);

// Admin-only routes
router.use(requireAdmin);

router.get('/stalls', validate(adminSchemas.emptyParams), getAdminStalls);
router.post('/stalls', validate(adminSchemas.createStall), createStall);
router.post('/stall-owners', validate(adminSchemas.createStallOwner), createStallOwner);
router.post('/accounts', validate(adminSchemas.createAdminAccount), createAdmin);
router.get('/transactions', validate(adminSchemas.getTransactions), getTransactions);
router.get('/revenue', validate(adminSchemas.emptyParams), getRevenueReport);
router.post('/force-verify/:order_id', validate(adminSchemas.forceVerifyPayment), forceVerifyPayment);

export default router;
