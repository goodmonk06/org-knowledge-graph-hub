import { FastifyInstance } from 'fastify';
import edgeService from '../services/edge.service';
import { createEdgeSchema, edgeIdSchema, listEdgesQuerySchema } from '../lib/validation';
import { NotFoundError } from '../lib/errors';
import { recordCounter, recordHistogram } from '../lib/metrics';

export async function edgeRoutes(fastify: FastifyInstance) {
  // Create an edge
  fastify.post('/edges', async (request, reply) => {
    const startTime = Date.now();
    const input = createEdgeSchema.parse(request.body);

    const edge = await edgeService.createEdge(input);

    recordCounter('edges.created', 1, { relation_type: edge.relation_type });
    recordHistogram('edges.create.duration', Date.now() - startTime);

    reply.code(201).send(edge);
  });

  // Get an edge by ID
  fastify.get<{ Params: { id: string } }>('/edges/:id', async (request, reply) => {
    const { id } = edgeIdSchema.parse({ id: request.params.id });

    const edge = await edgeService.getEdgeById(id);
    if (!edge) {
      throw new NotFoundError('Edge', id);
    }

    recordCounter('edges.retrieved', 1, { relation_type: edge.relation_type });
    reply.send(edge);
  });

  // List edges with optional filtering
  fastify.get('/edges', async (request, reply) => {
    const query = listEdgesQuerySchema.parse(request.query);

    let edges;
    if (query.node_id) {
      edges = await edgeService.getEdgesByNodeId(query.node_id);
    } else if (query.relation_type) {
      edges = await edgeService.getEdgesByRelationType(query.relation_type);
    } else {
      edges = await edgeService.listEdges(query.limit, query.offset);
    }

    recordCounter('edges.listed', 1, {
      filter: query.node_id ? 'node' : query.relation_type ? 'relation' : 'all',
    });
    reply.send(edges);
  });

  // Delete an edge
  fastify.delete<{ Params: { id: string } }>('/edges/:id', async (request, reply) => {
    const { id } = edgeIdSchema.parse({ id: request.params.id });

    const deleted = await edgeService.deleteEdge(id);
    if (!deleted) {
      throw new NotFoundError('Edge', id);
    }

    recordCounter('edges.deleted', 1);
    reply.code(204).send();
  });
}
