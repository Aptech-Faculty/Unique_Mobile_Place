import mongoose from 'mongoose';
import app from '../src/app.js';

async function ensureConnection() {
  if (mongoose.connection.readyState === 1) return;
  if (!global.__mongoConnectionPromise) {
    global.__mongoConnectionPromise = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
      .then(() => console.log('MongoDB connected (serverless)'))
      .catch((err) => {
        global.__mongoConnectionPromise = null;
        throw err;
      });
  }
  await global.__mongoConnectionPromise;
}

export default async function handler(req, res) {
  await ensureConnection();
  return app(req, res);
}
