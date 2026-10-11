import express from 'express';
import {
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship,
  getCompanyPostings
} from '../controllers/internshipController.js';
import { protect, authorize, optionalProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', optionalProtect, getAllInternships);
router.get('/my-postings', protect, authorize('company'), getCompanyPostings);
router.get('/:id', optionalProtect, getInternshipById);

router.post('/', protect, authorize('company'), createInternship);
router.put('/:id', protect, authorize('company', 'admin'), updateInternship);
router.delete('/:id', protect, authorize('company', 'admin'), deleteInternship);

export default router;
