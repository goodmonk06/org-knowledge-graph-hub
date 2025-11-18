import pool from '../db/pool';
import { Node, CreateNodeInput, UpdateNodeInput, NodeType } from '../types';

export class NodeService {
  async createNode(input: CreateNodeInput): Promise<Node> {
    const { type, name, meta_json = {} } = input;

    const result = await pool.query(
      `INSERT INTO nodes (type, name, meta_json)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [type, name, JSON.stringify(meta_json)]
    );

    return result.rows[0];
  }

  async getNodeById(id: string): Promise<Node | null> {
    const result = await pool.query(
      'SELECT * FROM nodes WHERE id = $1',
      [id]
    );

    return result.rows[0] || null;
  }

  async listNodes(type?: NodeType, limit: number = 100, offset: number = 0): Promise<Node[]> {
    let query = 'SELECT * FROM nodes';
    const params: any[] = [];

    if (type) {
      query += ' WHERE type = $1';
      params.push(type);
    }

    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await pool.query(query, params);
    return result.rows;
  }

  async updateNode(id: string, input: UpdateNodeInput): Promise<Node | null> {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (input.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      params.push(input.name);
    }

    if (input.meta_json !== undefined) {
      updates.push(`meta_json = $${paramIndex++}`);
      params.push(JSON.stringify(input.meta_json));
    }

    if (updates.length === 0) {
      return this.getNodeById(id);
    }

    params.push(id);

    const result = await pool.query(
      `UPDATE nodes SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );

    return result.rows[0] || null;
  }

  async deleteNode(id: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM nodes WHERE id = $1 RETURNING id',
      [id]
    );

    return result.rowCount !== null && result.rowCount > 0;
  }

  async searchNodes(query: string, type?: NodeType): Promise<Node[]> {
    let sql = 'SELECT * FROM nodes WHERE name ILIKE $1';
    const params: any[] = [`%${query}%`];

    if (type) {
      sql += ' AND type = $2';
      params.push(type);
    }

    sql += ' ORDER BY name LIMIT 50';

    const result = await pool.query(sql, params);
    return result.rows;
  }
}

export default new NodeService();
