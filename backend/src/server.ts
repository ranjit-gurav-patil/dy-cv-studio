import { createApp } from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';
import { logger } from './utils/logger';

async function bootstrap() {
  await connectDatabase();
  const app = createApp();
  app.listen(env.port, () => {
    logger.info(`Dysonway CV Studio API listening on http://localhost:${env.port}`);
    logger.info(`Accepting CORS requests from ${env.clientUrl}`);
  });
}

bootstrap().catch((err) => {
  logger.error('Fatal server startup error:', err);
  process.exit(1);
});
