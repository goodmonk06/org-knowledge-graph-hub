import { FastifyInstance } from 'fastify';
import graphService from '../services/graph.service';
import { graphQuerySchema } from '../lib/validation';
import { recordCounter, recordHistogram } from '../lib/metrics';

export async function graphRoutes(fastify: FastifyInstance) {
  // Get neighborhood of a node
  fastify.get('/graph', async (request, reply) => {
    const startTime = Date.now();
    const query = graphQuerySchema.parse(request.query);

    const result = await graphService.getNeighborhood(query);

    recordCounter('graph.neighborhood.retrieved', 1, { depth: query.depth });
    recordHistogram('graph.neighborhood.duration', Date.now() - startTime);
    recordGauge('graph.neighborhood.nodes_returned', result.nodes.length);
    recordGauge('graph.neighborhood.edges_returned', result.edges.length);

    reply.send(result);
  });

  // Get graph statistics
  fastify.get('/graph/stats', async (request, reply) => {
    const stats = await graphService.getGraphStats();

    recordCounter('graph.stats.retrieved', 1);
    reply.send(stats);
  });
}

function recordGauge(name: string, value: number) {
  // Import at the top would be better, but this is a quick fix
  const { recordGauge: recordGaugeMetric } = require('../lib/metrics');
  recordGaugeMetric(name, value);
}
