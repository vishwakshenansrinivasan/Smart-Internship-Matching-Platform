import express from 'express';
import { getRecommendations } from '../controllers/recommendationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('student'));

router.get('/', getRecommendations);

export default router;
