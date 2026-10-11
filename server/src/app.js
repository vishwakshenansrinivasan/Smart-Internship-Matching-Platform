import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import internshipRoutes from './routes/internshipRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import savedInternshipRoutes from './routes/savedInternshipRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// Security and utility middlewares
app.use(helmet());
app.use(cors({
  origin: '*', // Allow client connections
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'Smart Internship Matching Platform API'
  });
});

// Mount modular REST API endpoints
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/companies', companyRoutes);
app.use('/api/v1/internships', internshipRoutes);
app.use('/api/v1/recommendations', recommendationRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1/saved-internships', savedInternshipRoutes);
app.use('/api/v1/admin', adminRoutes);

// Error handling middlewares
app.use(notFound);
app.use(errorHandler);

export default app;
