import { config } from './config/env.js';
import { connectToDatabase } from './config/db.js';
import app from './app.js';

try {
  await connectToDatabase();
  app.listen(config.port, () => {
    console.log(`DevTrack API listening on port ${config.port}`);
  });
} catch (error) {
  console.error('Failed to start DevTrack API:', error);
  process.exitCode = 1;
}

