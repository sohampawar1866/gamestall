import express from 'express';
import { googleLogin, adminLogin } from '../controllers/authController.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { authSchemas } from '../validators/authValidators.js';

const router = express.Router();

router.post('/google', loginLimiter, validate(authSchemas.googleLogin), googleLogin);
router.post('/admin/login', loginLimiter, validate(authSchemas.adminLogin), adminLogin);

export default router;
