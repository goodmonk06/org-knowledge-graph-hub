import pool from '../db/pool';
import { Node, Edge, GraphQueryParams, GraphQueryResult } from '../types';

export class GraphService {
  /**
   * Get the neighborhood of a node up to a given depth using BFS
   */
  async getNeighborhood(params: GraphQueryParams): Promise<GraphQueryResult> {
    const { id, depth = 2 } = params;

    // Get the center node
    const centerNodeResult = await pool.query(
      'SELECT * FROM nodes WHERE id = $1',
      [id]
    );

    if (centerNodeResult.rows.length === 0) {
      throw new Error(`Node with id ${id} not found`);
    }

    const centerNode: Node = centerNodeResult.rows[0];

    // Use a recursive CTE to traverse the graph
    const query = `
      WITH RECURSIVE graph_traverse AS (
        -- Base case: start with the center node
        SELECT
          n.id,
          n.type,
          n.name,
          n.meta_json,
          n.created_at,
          n.updated_at,
          0 as depth,
          ARRAY[n.id] as path
        FROM nodes n
        WHERE n.id = $1

        UNION ALL

        -- Recursive case: find connected nodes
        SELECT
          n.id,
          n.type,
          n.name,
          n.meta_json,
          n.created_at,
          n.updated_at,
          gt.depth + 1,
          gt.path || n.id
        FROM graph_traverse gt
        JOIN edges e ON (e.from_id = gt.id OR e.to_id = gt.id)
        JOIN nodes n ON (
          CASE
            WHEN e.from_id = gt.id THEN e.to_id
            ELSE e.from_id
          END = n.id
        )
        WHERE
          gt.depth < $2
          AND NOT (n.id = ANY(gt.path))  -- Prevent cycles
      )
      SELECT DISTINCT ON (id) *
      FROM graph_traverse
      ORDER BY id, depth;
    `;

    const nodesResult = await pool.query(query, [id, depth]);
    const nodes: Node[] = nodesResult.rows.map(row => ({
      id: row.id,
      type: row.type,
      name: row.name,
      meta_json: row.meta_json,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));

    // Get all edges between the found nodes
    const nodeIds = nodes.map(n => n.id);

    const edgesQuery = `
      SELECT * FROM edges
      WHERE from_id = ANY($1::uuid[]) AND to_id = ANY($1::uuid[])
    `;

    const edgesResult = await pool.query(edgesQuery, [nodeIds]);
    const edges: Edge[] = edgesResult.rows;

    return {
      center_node: centerNode,
      nodes,
      edges,
      depth,
    };
  }

  /**
   * Get statistics about the graph
   */
  async getGraphStats() {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM nodes) as total_nodes,
        (SELECT COUNT(*) FROM edges) as total_edges,
        (SELECT json_object_agg(type, count) FROM (
          SELECT type, COUNT(*) as count FROM nodes GROUP BY type
        ) t) as nodes_by_type,
        (SELECT json_object_agg(relation_type, count) FROM (
          SELECT relation_type, COUNT(*) as count FROM edges GROUP BY relation_type
        ) t) as edges_by_type
    `);

    return result.rows[0];
  }
}

export default new GraphService();
