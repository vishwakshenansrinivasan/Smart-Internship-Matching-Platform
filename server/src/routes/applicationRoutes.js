import express from 'express';
import {
  applyToInternship,
  getMyApplications,
  getApplicantsForInternship,
  updateApplicationStatus
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Student endpoints
router.post('/', authorize('student'), applyToInternship);
router.get('/my-applications', authorize('student'), getMyApplications);

// Company / Admin endpoints
router.get('/internship/:internshipId', authorize('company', 'admin'), getApplicantsForInternship);
router.patch('/:id/status', authorize('company', 'admin'), updateApplicationStatus);

export default router;
