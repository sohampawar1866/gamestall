import express from 'express';
import { googleLogin, adminLogin, logout } from '../controllers/authController.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/google', loginLimiter, googleLogin);
router.post('/admin/login', loginLimiter, adminLogin);
router.post('/logout', logout);

export default router;
