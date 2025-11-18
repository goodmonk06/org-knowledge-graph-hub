import { FastifyInstance } from 'fastify';
import nodeService from '../services/node.service';
import {
  createNodeSchema,
  updateNodeSchema,
  nodeIdSchema,
  listNodesQuerySchema,
  searchNodesQuerySchema,
} from '../lib/validation';
import { NotFoundError } from '../lib/errors';
import { recordCounter, recordHistogram } from '../lib/metrics';

export async function nodeRoutes(fastify: FastifyInstance) {
  // Create a node
  fastify.post('/nodes', async (request, reply) => {
    const startTime = Date.now();
    const input = createNodeSchema.parse(request.body);

    const node = await nodeService.createNode(input);

    recordCounter('nodes.created', 1, { type: node.type });
    recordHistogram('nodes.create.duration', Date.now() - startTime);

    reply.code(201).send(node);
  });

  // Get a node by ID
  fastify.get<{ Params: { id: string } }>('/nodes/:id', async (request, reply) => {
    const { id } = nodeIdSchema.parse({ id: request.params.id });

    const node = await nodeService.getNodeById(id);
    if (!node) {
      throw new NotFoundError('Node', id);
    }

    recordCounter('nodes.retrieved', 1, { type: node.type });
    reply.send(node);
  });

  // List nodes with optional filtering
  fastify.get('/nodes', async (request, reply) => {
    const query = listNodesQuerySchema.parse(request.query);

    const nodes = await nodeService.listNodes(query.type, query.limit, query.offset);

    recordCounter('nodes.listed', 1, { type: query.type || 'all' });
    reply.send(nodes);
  });

  // Update a node
  fastify.patch<{ Params: { id: string } }>('/nodes/:id', async (request, reply) => {
    const { id } = nodeIdSchema.parse({ id: request.params.id });
    const input = updateNodeSchema.parse(request.body);

    const node = await nodeService.updateNode(id, input);
    if (!node) {
      throw new NotFoundError('Node', id);
    }

    recordCounter('nodes.updated', 1, { type: node.type });
    reply.send(node);
  });

  // Delete a node
  fastify.delete<{ Params: { id: string } }>('/nodes/:id', async (request, reply) => {
    const { id } = nodeIdSchema.parse({ id: request.params.id });

    const deleted = await nodeService.deleteNode(id);
    if (!deleted) {
      throw new NotFoundError('Node', id);
    }

    recordCounter('nodes.deleted', 1);
    reply.code(204).send();
  });

  // Search nodes
  fastify.get('/nodes/search', async (request, reply) => {
    const query = searchNodesQuerySchema.parse(request.query);

    const nodes = await nodeService.searchNodes(query.q, query.type);

    recordCounter('nodes.searched', 1, { type: query.type || 'all' });
    reply.send(nodes);
  });
}
