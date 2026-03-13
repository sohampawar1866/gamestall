import express from 'express';
import { getStalls, getStallById } from '../controllers/stallController.js';

const router = express.Router();

// Public routes
router.get('/', getStalls);
router.get('/:id', getStallById);

export default router;
