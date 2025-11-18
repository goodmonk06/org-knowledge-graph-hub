import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import nodeService from '../services/node.service';
import { CreateNodeInput, UpdateNodeInput, NodeType } from '../types';

interface ListNodesQuery {
  type?: NodeType;
  limit?: string;
  offset?: string;
}

interface SearchNodesQuery {
  q: string;
  type?: NodeType;
}

export async function nodeRoutes(fastify: FastifyInstance) {
  // Create a node
  fastify.post<{ Body: CreateNodeInput }>('/nodes', async (request, reply) => {
    try {
      const node = await nodeService.createNode(request.body);
      reply.code(201).send(node);
    } catch (error: any) {
      reply.code(400).send({ error: error.message });
    }
  });

  // Get a node by ID
  fastify.get<{ Params: { id: string } }>('/nodes/:id', async (request, reply) => {
    try {
      const node = await nodeService.getNodeById(request.params.id);
      if (!node) {
        reply.code(404).send({ error: 'Node not found' });
        return;
      }
      reply.send(node);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  // List nodes with optional filtering
  fastify.get<{ Querystring: ListNodesQuery }>('/nodes', async (request, reply) => {
    try {
      const { type, limit = '100', offset = '0' } = request.query;
      const nodes = await nodeService.listNodes(
        type,
        parseInt(limit, 10),
        parseInt(offset, 10)
      );
      reply.send(nodes);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  // Update a node
  fastify.patch<{ Params: { id: string }; Body: UpdateNodeInput }>(
    '/nodes/:id',
    async (request, reply) => {
      try {
        const node = await nodeService.updateNode(request.params.id, request.body);
        if (!node) {
          reply.code(404).send({ error: 'Node not found' });
          return;
        }
        reply.send(node);
      } catch (error: any) {
        reply.code(400).send({ error: error.message });
      }
    }
  );

  // Delete a node
  fastify.delete<{ Params: { id: string } }>('/nodes/:id', async (request, reply) => {
    try {
      const deleted = await nodeService.deleteNode(request.params.id);
      if (!deleted) {
        reply.code(404).send({ error: 'Node not found' });
        return;
      }
      reply.code(204).send();
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  // Search nodes
  fastify.get<{ Querystring: SearchNodesQuery }>('/nodes/search', async (request, reply) => {
    try {
      const { q, type } = request.query;
      if (!q) {
        reply.code(400).send({ error: 'Query parameter "q" is required' });
        return;
      }
      const nodes = await nodeService.searchNodes(q, type);
      reply.send(nodes);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });
}
