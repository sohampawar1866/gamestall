import express from 'express';
import { googleLogin, adminLogin } from '../controllers/authController.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/google', loginLimiter, googleLogin);
router.post('/admin/login', loginLimiter, adminLogin);

export default router;
