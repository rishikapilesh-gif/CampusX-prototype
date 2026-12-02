import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from '../seed/seedData.js';

async function run() {
  try {
    await connectDB();
    const forceReset = process.argv.includes('--reset');
    await seedDatabase(forceReset);
    console.log('[Seed] CampusX database seeded successfully.');
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  }
}

run();
