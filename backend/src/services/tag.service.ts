import pool from '../db/pool';
import { Tag, CreateTagInput } from '../types';
import activityService from './activity.service';

export class TagService {
  async createTag(input: CreateTagInput): Promise<Tag> {
    const { name, color = '#3b82f6', description } = input;

    const result = await pool.query(
      `INSERT INTO tags (name, color, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, color, description]
    );

    const tag = result.rows[0];

    // Log activity
    await activityService.logActivity({
      entity_type: 'tag',
      entity_id: tag.id,
      action: 'created',
      actor_name: 'system',
    });

    return tag;
  }

  async getTagById(id: string): Promise<Tag | null> {
    const result = await pool.query('SELECT * FROM tags WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async getTagByName(name: string): Promise<Tag | null> {
    const result = await pool.query('SELECT * FROM tags WHERE name = $1', [name]);
    return result.rows[0] || null;
  }

  async listTags(): Promise<Tag[]> {
    const result = await pool.query('SELECT * FROM tags ORDER BY name');
    return result.rows;
  }

  async deleteTag(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM tags WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount && result.rowCount > 0) {
      await activityService.logActivity({
        entity_type: 'tag',
        entity_id: id,
        action: 'deleted',
        actor_name: 'system',
      });
      return true;
    }

    return false;
  }

  async tagNode(nodeId: string, tagId: string): Promise<void> {
    await pool.query(
      `INSERT INTO node_tags (node_id, tag_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [nodeId, tagId]
    );

    await activityService.logActivity({
      entity_type: 'node',
      entity_id: nodeId,
      action: 'tagged',
      metadata: { tag_id: tagId },
      actor_name: 'system',
    });
  }

  async untagNode(nodeId: string, tagId: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM node_tags WHERE node_id = $1 AND tag_id = $2 RETURNING *',
      [nodeId, tagId]
    );

    if (result.rowCount && result.rowCount > 0) {
      await activityService.logActivity({
        entity_type: 'node',
        entity_id: nodeId,
        action: 'untagged',
        metadata: { tag_id: tagId },
        actor_name: 'system',
      });
      return true;
    }

    return false;
  }

  async getNodeTags(nodeId: string): Promise<Tag[]> {
    const result = await pool.query(
      `SELECT t.* FROM tags t
       JOIN node_tags nt ON t.id = nt.tag_id
       WHERE nt.node_id = $1
       ORDER BY t.name`,
      [nodeId]
    );

    return result.rows;
  }

  async getNodesByTag(tagId: string): Promise<any[]> {
    const result = await pool.query(
      `SELECT n.* FROM nodes n
       JOIN node_tags nt ON n.id = nt.node_id
       WHERE nt.tag_id = $1
       ORDER BY n.name`,
      [tagId]
    );

    return result.rows;
  }

  async getTagStats(): Promise<Record<string, number>> {
    const result = await pool.query(`
      SELECT t.name, COUNT(nt.node_id) as count
      FROM tags t
      LEFT JOIN node_tags nt ON t.id = nt.tag_id
      GROUP BY t.id, t.name
      ORDER BY count DESC
    `);

    return result.rows.reduce((acc: Record<string, number>, row) => {
      acc[row.name] = parseInt(row.count, 10);
      return acc;
    }, {});
  }
}

export default new TagService();
