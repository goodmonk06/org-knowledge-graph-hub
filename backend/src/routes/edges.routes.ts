import { FastifyInstance } from 'fastify';
import edgeService from '../services/edge.service';
import { CreateEdgeInput } from '../types';

interface ListEdgesQuery {
  limit?: string;
  offset?: string;
  node_id?: string;
  relation_type?: string;
}

export async function edgeRoutes(fastify: FastifyInstance) {
  // Create an edge
  fastify.post<{ Body: CreateEdgeInput }>('/edges', async (request, reply) => {
    try {
      const edge = await edgeService.createEdge(request.body);
      reply.code(201).send(edge);
    } catch (error: any) {
      reply.code(400).send({ error: error.message });
    }
  });

  // Get an edge by ID
  fastify.get<{ Params: { id: string } }>('/edges/:id', async (request, reply) => {
    try {
      const edge = await edgeService.getEdgeById(request.params.id);
      if (!edge) {
        reply.code(404).send({ error: 'Edge not found' });
        return;
      }
      reply.send(edge);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  // List edges with optional filtering
  fastify.get<{ Querystring: ListEdgesQuery }>('/edges', async (request, reply) => {
    try {
      const { limit = '100', offset = '0', node_id, relation_type } = request.query;

      if (node_id) {
        const edges = await edgeService.getEdgesByNodeId(node_id);
        reply.send(edges);
        return;
      }

      if (relation_type) {
        const edges = await edgeService.getEdgesByRelationType(relation_type);
        reply.send(edges);
        return;
      }

      const edges = await edgeService.listEdges(
        parseInt(limit, 10),
        parseInt(offset, 10)
      );
      reply.send(edges);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  // Delete an edge
  fastify.delete<{ Params: { id: string } }>('/edges/:id', async (request, reply) => {
    try {
      const deleted = await edgeService.deleteEdge(request.params.id);
      if (!deleted) {
        reply.code(404).send({ error: 'Edge not found' });
        return;
      }
      reply.code(204).send();
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });
}
