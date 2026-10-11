import express from 'express';
import {
  getSavedInternships,
  saveInternship,
  unsaveInternship
} from '../controllers/savedInternshipController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('student'));

router.get('/', getSavedInternships);
router.post('/', saveInternship);
router.delete('/:internshipId', unsaveInternship);

export default router;
