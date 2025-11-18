import { FastifyInstance } from 'fastify';
import graphService from '../services/graph.service';
import { NodeType } from '../types';

interface GraphQuery {
  id: string;
  type?: NodeType;
  depth?: string;
}

export async function graphRoutes(fastify: FastifyInstance) {
  // Get neighborhood of a node
  fastify.get<{ Querystring: GraphQuery }>('/graph', async (request, reply) => {
    try {
      const { id, type, depth = '2' } = request.query;

      if (!id) {
        reply.code(400).send({ error: 'Query parameter "id" is required' });
        return;
      }

      const result = await graphService.getNeighborhood({
        id,
        type,
        depth: parseInt(depth, 10),
      });

      reply.send(result);
    } catch (error: any) {
      if (error.message.includes('not found')) {
        reply.code(404).send({ error: error.message });
        return;
      }
      reply.code(500).send({ error: error.message });
    }
  });

  // Get graph statistics
  fastify.get('/graph/stats', async (request, reply) => {
    try {
      const stats = await graphService.getGraphStats();
      reply.send(stats);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });
}
