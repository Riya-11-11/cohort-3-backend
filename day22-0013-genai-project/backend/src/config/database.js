import mongoose from 'mongoose';
import { getMongoUri } from './env.js';

export async function connectDatabase() {
  await mongoose.connect(getMongoUri());
  console.log('Connected to MongoDB.');
}
