import express from 'express';
import { googleLogin, adminLogin } from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { authSchemas } from '../validators/authValidators.js';

const router = express.Router();

router.post('/google', validate(authSchemas.googleLogin), googleLogin);
router.post('/admin/login', validate(authSchemas.adminLogin), adminLogin);

export default router;
