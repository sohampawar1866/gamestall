import express from 'express';
import { studentLogin, studentSignup, adminLogin, logout } from '../controllers/authController.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/login', loginLimiter, studentLogin);
router.post('/signup', loginLimiter, studentSignup);
router.post('/admin/login', loginLimiter, adminLogin);
router.post('/logout', logout);

export default router;
