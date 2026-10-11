import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let mongoServerInstance = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/internship_matching';

  try {
    // First attempt to connect to specified MongoDB URI with a fast failure timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[Database] Successfully connected to MongoDB at ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`);
    return mongoose.connection;
  } catch (err) {
    console.warn(`[Database] Could not connect to external MongoDB at ${uri} (${err.message}).`);
    console.log('[Database] Initializing standalone in-memory MongoDB fallback...');

    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoServerInstance = await MongoMemoryServer.create({
        instance: {
          dbName: 'internship_matching'
        }
      });
      const inMemoryUri = mongoServerInstance.getUri();
      await mongoose.connect(inMemoryUri);
      console.log(`[Database] Standalone in-memory MongoDB running at: ${inMemoryUri}`);
      return mongoose.connection;
    } catch (memoryErr) {
      console.error('[Database] Fatal: Failed to initialize in-memory database:', memoryErr);
      throw memoryErr;
    }
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoServerInstance) {
      await mongoServerInstance.stop();
    }
  } catch (err) {
    console.error('[Database] Disconnect error:', err);
  }
};

export default connectDB;
