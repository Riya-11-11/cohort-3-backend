import { createApp } from './src/app/app.js';
import { connectDatabase } from './src/config/database.js';
import { PORT } from './src/config/env.js';

async function startServer() {
  await connectDatabase();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Downboot API listening on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error(
    'Failed to start Downboot API:',
    error instanceof Error ? error.name : 'Unknown error',
  );
  process.exitCode = 1;
});
