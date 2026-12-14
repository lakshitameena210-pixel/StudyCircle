
import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB(uri = env.mongoUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri);

  console.log(`MongoDB Connected: ${conn.connection.host}`);
  console.log(`Database Name: ${conn.connection.name}`);

  return conn.connection;
}
