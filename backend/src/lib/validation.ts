import { z } from 'zod';

// Node type enum
export const nodeTypeSchema = z.enum(['person', 'project', 'doc', 'system', 'other']);

// Node schemas
export const createNodeSchema = z.object({
  type: nodeTypeSchema,
  name: z.string().min(1).max(255),
  meta_json: z.record(z.any()).optional().default({}),
});

export const updateNodeSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  meta_json: z.record(z.any()).optional(),
});

export const nodeIdSchema = z.object({
  id: z.string().uuid(),
});

export const listNodesQuerySchema = z.object({
  type: nodeTypeSchema.optional(),
  limit: z.coerce.number().int().min(1).max(1000).optional().default(100),
  offset: z.coerce.number().int().min(0).optional().default(0),
});

export const searchNodesQuerySchema = z.object({
  q: z.string().min(1),
  type: nodeTypeSchema.optional(),
});

// Edge schemas
export const createEdgeSchema = z.object({
  from_id: z.string().uuid(),
  to_id: z.string().uuid(),
  relation_type: z.string().min(1).max(100),
  meta_json: z.record(z.any()).optional().default({}),
});

export const listEdgesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(1000).optional().default(100),
  offset: z.coerce.number().int().min(0).optional().default(0),
  node_id: z.string().uuid().optional(),
  relation_type: z.string().optional(),
});

export const edgeIdSchema = z.object({
  id: z.string().uuid(),
});

// Graph query schemas
export const graphQuerySchema = z.object({
  id: z.string().uuid(),
  type: nodeTypeSchema.optional(),
  depth: z.coerce.number().int().min(1).max(5).optional().default(2),
});

// Type exports
export type CreateNodeInput = z.infer<typeof createNodeSchema>;
export type UpdateNodeInput = z.infer<typeof updateNodeSchema>;
export type ListNodesQuery = z.infer<typeof listNodesQuerySchema>;
export type SearchNodesQuery = z.infer<typeof searchNodesQuerySchema>;
export type CreateEdgeInput = z.infer<typeof createEdgeSchema>;
export type ListEdgesQuery = z.infer<typeof listEdgesQuerySchema>;
export type GraphQuery = z.infer<typeof graphQuerySchema>;
