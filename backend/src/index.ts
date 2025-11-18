import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config';
import { nodeRoutes } from './routes/nodes.routes';
import { edgeRoutes } from './routes/edges.routes';
import { graphRoutes } from './routes/graph.routes';

const fastify = Fastify({
  logger: {
    level: config.nodeEnv === 'development' ? 'info' : 'warn',
  },
});

async function start() {
  try {
    // Register CORS
    await fastify.register(cors, {
      origin: config.nodeEnv === 'development' ? '*' : ['http://localhost:3000'],
    });

    // Health check
    fastify.get('/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() };
    });

    // Register routes
    await fastify.register(nodeRoutes);
    await fastify.register(edgeRoutes);
    await fastify.register(graphRoutes);

    // Start server
    await fastify.listen({ port: config.port, host: '0.0.0.0' });

    console.log(`
╔═══════════════════════════════════════════════╗
║  Organization Knowledge Graph Hub            ║
║  API Server running on port ${config.port}           ║
╚═══════════════════════════════════════════════╝
    `);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
