import pool from './pool';
import { logger } from '../lib/logger';

async function reset() {
  const client = await pool.connect();

  try {
    logger.info('Resetting database...');

    // Drop all tables
    await client.query('DROP TABLE IF EXISTS edges CASCADE');
    await client.query('DROP TABLE IF EXISTS nodes CASCADE');
    await client.query('DROP FUNCTION IF EXISTS update_updated_at_column CASCADE');

    logger.info('All tables dropped successfully');

    logger.info('Database reset complete. Run migrations to recreate schema.');
  } catch (error) {
    logger.error(error, 'Database reset failed');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

reset().catch((error) => {
  console.error(error);
  process.exit(1);
});
