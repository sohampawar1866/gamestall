import express from 'express';
import { getAdminStalls, createStall, updateStall, deleteStall, createAdmin, getAdminAccounts, deleteAdmin, createStallOwner, getTransactions, getRevenueReport, getHouseLeaderboard, getHouseConfig, updateHouseConfig, forceVerifyPayment, createGame, updateGame, deleteGame, createTier, updateTier, deleteTier } from '../controllers/adminController.js';
import { validate } from '../middleware/validate.js';
import { adminSchemas } from '../validators/adminValidators.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public routes
router.get('/house-points', validate(adminSchemas.emptyParams), getHouseLeaderboard);
router.get('/house-config', validate(adminSchemas.emptyParams), getHouseConfig);

// Admin-only routes
router.use(requireAdmin);

router.get('/stalls', validate(adminSchemas.emptyParams), getAdminStalls);
router.post('/stalls', validate(adminSchemas.createStall), createStall);
router.put('/stalls/:stall_id', validate(adminSchemas.updateStall), updateStall);
router.delete('/stalls/:stall_id', validate(adminSchemas.idParam('stall_id')), deleteStall);
router.post('/stall-owners', validate(adminSchemas.createStallOwner), createStallOwner);
router.post('/accounts', validate(adminSchemas.createAdminAccount), createAdmin);
router.get('/accounts', validate(adminSchemas.emptyParams), getAdminAccounts);
router.delete('/accounts/:admin_id', validate(adminSchemas.idParam('admin_id')), deleteAdmin);
router.get('/transactions', validate(adminSchemas.getTransactions), getTransactions);
router.get('/revenue', validate(adminSchemas.emptyParams), getRevenueReport);
router.put('/house-config', validate(adminSchemas.updateHouseConfig), updateHouseConfig);
router.post('/force-verify/:order_id', validate(adminSchemas.forceVerifyPayment), forceVerifyPayment);

// Game Management
router.post('/games', validate(adminSchemas.createGame), createGame);
router.put('/games/:game_id', validate(adminSchemas.updateGame), updateGame);
router.delete('/games/:game_id', validate(adminSchemas.idParam('game_id')), deleteGame);

// Tier Management
router.post('/tiers', validate(adminSchemas.createTier), createTier);
router.put('/tiers/:tier_id', validate(adminSchemas.updateTier), updateTier);
router.delete('/tiers/:tier_id', validate(adminSchemas.idParam('tier_id')), deleteTier);

export default router;
