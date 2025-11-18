import { describe, it, expect } from 'vitest';
import {
  createNodeSchema,
  updateNodeSchema,
  nodeIdSchema,
  createEdgeSchema,
  graphQuerySchema,
  listNodesQuerySchema,
} from '../validation';

describe('Validation Schemas', () => {
  describe('createNodeSchema', () => {
    it('should validate a valid node creation', () => {
      const validNode = {
        type: 'person',
        name: 'John Doe',
        meta_json: { email: 'john@example.com' },
      };

      const result = createNodeSchema.parse(validNode);
      expect(result).toEqual(validNode);
    });

    it('should apply default empty meta_json', () => {
      const nodeWithoutMeta = {
        type: 'project',
        name: 'Test Project',
      };

      const result = createNodeSchema.parse(nodeWithoutMeta);
      expect(result.meta_json).toEqual({});
    });

    it('should reject invalid node type', () => {
      const invalidNode = {
        type: 'invalid',
        name: 'Test',
      };

      expect(() => createNodeSchema.parse(invalidNode)).toThrow();
    });

    it('should reject empty name', () => {
      const invalidNode = {
        type: 'person',
        name: '',
      };

      expect(() => createNodeSchema.parse(invalidNode)).toThrow();
    });

    it('should reject name longer than 255 characters', () => {
      const invalidNode = {
        type: 'person',
        name: 'a'.repeat(256),
      };

      expect(() => createNodeSchema.parse(invalidNode)).toThrow();
    });
  });

  describe('updateNodeSchema', () => {
    it('should validate partial update', () => {
      const update = {
        name: 'New Name',
      };

      const result = updateNodeSchema.parse(update);
      expect(result).toEqual(update);
    });

    it('should validate meta_json only update', () => {
      const update = {
        meta_json: { status: 'active' },
      };

      const result = updateNodeSchema.parse(update);
      expect(result).toEqual(update);
    });

    it('should allow empty update', () => {
      const result = updateNodeSchema.parse({});
      expect(result).toEqual({});
    });
  });

  describe('nodeIdSchema', () => {
    it('should validate valid UUID', () => {
      const validId = {
        id: '123e4567-e89b-12d3-a456-426614174000',
      };

      const result = nodeIdSchema.parse(validId);
      expect(result).toEqual(validId);
    });

    it('should reject invalid UUID', () => {
      const invalidId = {
        id: 'not-a-uuid',
      };

      expect(() => nodeIdSchema.parse(invalidId)).toThrow();
    });
  });

  describe('createEdgeSchema', () => {
    it('should validate a valid edge creation', () => {
      const validEdge = {
        from_id: '123e4567-e89b-12d3-a456-426614174000',
        to_id: '123e4567-e89b-12d3-a456-426614174001',
        relation_type: 'works_on',
        meta_json: { since: '2024-01-01' },
      };

      const result = createEdgeSchema.parse(validEdge);
      expect(result).toEqual(validEdge);
    });

    it('should apply default empty meta_json', () => {
      const edgeWithoutMeta = {
        from_id: '123e4567-e89b-12d3-a456-426614174000',
        to_id: '123e4567-e89b-12d3-a456-426614174001',
        relation_type: 'works_on',
      };

      const result = createEdgeSchema.parse(edgeWithoutMeta);
      expect(result.meta_json).toEqual({});
    });

    it('should reject invalid UUIDs', () => {
      const invalidEdge = {
        from_id: 'not-a-uuid',
        to_id: '123e4567-e89b-12d3-a456-426614174001',
        relation_type: 'works_on',
      };

      expect(() => createEdgeSchema.parse(invalidEdge)).toThrow();
    });

    it('should reject empty relation_type', () => {
      const invalidEdge = {
        from_id: '123e4567-e89b-12d3-a456-426614174000',
        to_id: '123e4567-e89b-12d3-a456-426614174001',
        relation_type: '',
      };

      expect(() => createEdgeSchema.parse(invalidEdge)).toThrow();
    });
  });

  describe('graphQuerySchema', () => {
    it('should validate valid graph query', () => {
      const validQuery = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        depth: '3',
      };

      const result = graphQuerySchema.parse(validQuery);
      expect(result.id).toBe(validQuery.id);
      expect(result.depth).toBe(3);
    });

    it('should apply default depth of 2', () => {
      const query = {
        id: '123e4567-e89b-12d3-a456-426614174000',
      };

      const result = graphQuerySchema.parse(query);
      expect(result.depth).toBe(2);
    });

    it('should reject depth > 5', () => {
      const invalidQuery = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        depth: '10',
      };

      expect(() => graphQuerySchema.parse(invalidQuery)).toThrow();
    });

    it('should reject depth < 1', () => {
      const invalidQuery = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        depth: '0',
      };

      expect(() => graphQuerySchema.parse(invalidQuery)).toThrow();
    });
  });

  describe('listNodesQuerySchema', () => {
    it('should validate query with all parameters', () => {
      const query = {
        type: 'person',
        limit: '50',
        offset: '10',
      };

      const result = listNodesQuerySchema.parse(query);
      expect(result.type).toBe('person');
      expect(result.limit).toBe(50);
      expect(result.offset).toBe(10);
    });

    it('should apply default limit and offset', () => {
      const result = listNodesQuerySchema.parse({});
      expect(result.limit).toBe(100);
      expect(result.offset).toBe(0);
    });

    it('should reject limit > 1000', () => {
      const invalidQuery = {
        limit: '2000',
      };

      expect(() => listNodesQuerySchema.parse(invalidQuery)).toThrow();
    });

    it('should reject negative offset', () => {
      const invalidQuery = {
        offset: '-1',
      };

      expect(() => listNodesQuerySchema.parse(invalidQuery)).toThrow();
    });
  });
});
