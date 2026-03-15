import express from 'express';
import { getStalls, getStallById, getHouseRankings } from '../controllers/stallController.js';
import { validate } from '../middleware/validate.js';
import { stallSchemas } from '../validators/stallValidators.js';

const router = express.Router();

// Public routes
router.get('/', validate(stallSchemas.getAllStalls), getStalls);
router.get('/house/:houseId/rankings', getHouseRankings);
router.get('/:id', validate(stallSchemas.getStall), getStallById);

export default router;
