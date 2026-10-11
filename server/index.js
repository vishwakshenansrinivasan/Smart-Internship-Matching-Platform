import dotenv from 'dotenv';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import User from './src/models/User.js';
import { seedDatabase } from './src/scripts/seedData.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    // Auto-seed if database is currently blank
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Database] Database is empty. Running initial demo seed data...');
      await seedDatabase();
      console.log('[Database] Seed completed successfully!');
    }

    const server = app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`🚀 Smart Internship Matching Platform Server Running`);
      console.log(`📡 URL: http://localhost:${PORT}`);
      console.log(`🛠️ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`====================================================`);
    });

    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Promise Rejection:', err);
    });

    return server;
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
