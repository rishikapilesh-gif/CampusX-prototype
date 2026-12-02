import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { ensureAdminAccount, seedDatabase } from './seed/seedData.js';

async function start() {
  try {
    await connectDB();
    await ensureAdminAccount();

    // Auto-seed demonstration data if the database is completely empty in non-test environments
    if (env.nodeEnv !== 'test') {
      await seedDatabase(false);
    }

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`[CampusX API] Listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[CampusX API] Startup failure:', err);
    process.exit(1);
  }
}

start();
