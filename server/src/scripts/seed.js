import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

dotenv.config();

async function runSeed() {
  try {
    console.log('[Seed Runner] Connecting to database...');
    await connectDB();
    console.log('[Seed Runner] Executing seed process...');
    await seedDatabase();
    console.log('[Seed Runner] Seed successfully finished!');
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed Runner] Error while seeding:', err);
    process.exit(1);
  }
}

runSeed();
