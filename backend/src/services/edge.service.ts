import pool from '../db/pool';
import { Edge, CreateEdgeInput, GraphEdge } from '../types';

export class EdgeService {
  async createEdge(input: CreateEdgeInput): Promise<Edge> {
    const { from_id, to_id, relation_type, meta_json = {} } = input;

    const result = await pool.query(
      `INSERT INTO edges (from_id, to_id, relation_type, meta_json)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [from_id, to_id, relation_type, JSON.stringify(meta_json)]
    );

    return result.rows[0];
  }

  async getEdgeById(id: string): Promise<Edge | null> {
    const result = await pool.query(
      'SELECT * FROM edges WHERE id = $1',
      [id]
    );

    return result.rows[0] || null;
  }

  async getEdgesByNodeId(nodeId: string): Promise<GraphEdge[]> {
    const result = await pool.query(
      `SELECT
        e.*,
        fn.id as from_node_id, fn.type as from_node_type, fn.name as from_node_name, fn.meta_json as from_node_meta,
        tn.id as to_node_id, tn.type as to_node_type, tn.name as to_node_name, tn.meta_json as to_node_meta
       FROM edges e
       JOIN nodes fn ON e.from_id = fn.id
       JOIN nodes tn ON e.to_id = tn.id
       WHERE e.from_id = $1 OR e.to_id = $1
       ORDER BY e.created_at DESC`,
      [nodeId]
    );

    return result.rows.map(row => ({
      id: row.id,
      from_id: row.from_id,
      to_id: row.to_id,
      relation_type: row.relation_type,
      meta_json: row.meta_json,
      created_at: row.created_at,
      from_node: {
        id: row.from_node_id,
        type: row.from_node_type,
        name: row.from_node_name,
        meta_json: row.from_node_meta,
        created_at: row.created_at,
        updated_at: row.updated_at,
      },
      to_node: {
        id: row.to_node_id,
        type: row.to_node_type,
        name: row.to_node_name,
        meta_json: row.to_node_meta,
        created_at: row.created_at,
        updated_at: row.updated_at,
      },
    }));
  }

  async listEdges(limit: number = 100, offset: number = 0): Promise<Edge[]> {
    const result = await pool.query(
      'SELECT * FROM edges ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    return result.rows;
  }

  async deleteEdge(id: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM edges WHERE id = $1 RETURNING id',
      [id]
    );

    return result.rowCount !== null && result.rowCount > 0;
  }

  async getEdgesByRelationType(relationType: string): Promise<Edge[]> {
    const result = await pool.query(
      'SELECT * FROM edges WHERE relation_type = $1 ORDER BY created_at DESC',
      [relationType]
    );

    return result.rows;
  }
}

export default new EdgeService();
