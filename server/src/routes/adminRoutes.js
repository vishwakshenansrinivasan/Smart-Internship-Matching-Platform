import express from 'express';
import {
  getAdminStats,
  getAllUsers,
  updateUserStatus,
  updateCompanyVerification,
  deleteAnyInternship
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserStatus);
router.patch('/companies/:id/status', updateCompanyVerification);
router.delete('/internships/:id', deleteAnyInternship);

export default router;
