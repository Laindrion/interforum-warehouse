import { createApp } from './app';
import { env } from './config/env';
import { assertDatabaseConnection } from './config/database';
import { syncDatabase } from './models';

async function bootstrap(): Promise<void> {
   try {
      await assertDatabaseConnection();
      // eslint-disable-next-line no-console
      console.log('✅ Database connection established');

      // In development, sync models. In production, prefer migrations.
      if (!env.isProduction || process.env.DB_SYNC === 'true') {
         await syncDatabase({ alter: true });
         // eslint-disable-next-line no-console
         console.log('✅ Database models synchronized');
      }

      const app = createApp();
      app.listen(env.port, () => {
         // eslint-disable-next-line no-console
         console.log(`🚀 API listening on http://localhost:${env.port}/api`);
      });
   } catch (err) {
      // eslint-disable-next-line no-console
      console.error('❌ Failed to start server:', err);
      process.exit(1);
   }
}

void bootstrap();
