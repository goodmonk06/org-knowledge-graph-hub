import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config';
import { nodeRoutes } from './routes/nodes.routes';
import { edgeRoutes } from './routes/edges.routes';
import { graphRoutes } from './routes/graph.routes';
import { errorHandler } from './lib/errors';
import { logger } from './lib/logger';
import { getMetrics } from './lib/metrics';

const fastify = Fastify({
  logger,
  disableRequestLogging: false,
});

async function start() {
  try {
    // Set error handler
    fastify.setErrorHandler(errorHandler);

    // Register CORS
    await fastify.register(cors, {
      origin: config.nodeEnv === 'development' ? '*' : ['http://localhost:3000'],
    });

    // Health check
    fastify.get('/health', async () => {
      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        env: config.nodeEnv,
      };
    });

    // Metrics endpoint (dev only)
    if (config.nodeEnv === 'development') {
      fastify.get('/metrics', async () => {
        return getMetrics();
      });
    }

    // Register routes
    await fastify.register(nodeRoutes);
    await fastify.register(edgeRoutes);
    await fastify.register(graphRoutes);

    // Start server
    await fastify.listen({ port: config.port, host: '0.0.0.0' });

    logger.info(`
╔═══════════════════════════════════════════════╗
║  Organization Knowledge Graph Hub            ║
║  API Server running on port ${config.port}           ║
║  Environment: ${config.nodeEnv.padEnd(27)}║
╚═══════════════════════════════════════════════╝
    `);
  } catch (err) {
    logger.error(err, 'Failed to start server');
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  await fastify.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  await fastify.close();
  process.exit(0);
});

start();
