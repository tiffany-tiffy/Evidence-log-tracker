import mongoose from 'mongoose';
import app from './app.js';
import { config } from './config.js';

async function start() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('MongoDB connected');
    app.listen(config.port, () => console.log('Server running on port ' + config.port));
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();
