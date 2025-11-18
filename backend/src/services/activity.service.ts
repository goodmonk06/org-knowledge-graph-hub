import pool from '../db/pool';
import { Activity, CreateActivityInput } from '../types';

export class ActivityService {
  async logActivity(input: CreateActivityInput): Promise<Activity> {
    const { entity_type, entity_id, action, actor_id, actor_name, changes, metadata = {} } = input;

    const result = await pool.query(
      `INSERT INTO activities (entity_type, entity_id, action, actor_id, actor_name, changes, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        entity_type,
        entity_id,
        action,
        actor_id,
        actor_name,
        changes ? JSON.stringify(changes) : null,
        JSON.stringify(metadata),
      ]
    );

    return result.rows[0];
  }

  async getActivities(
    limit: number = 50,
    offset: number = 0,
    filters?: {
      entity_type?: string;
      entity_id?: string;
      action?: string;
      actor_id?: string;
    }
  ): Promise<Activity[]> {
    let query = 'SELECT * FROM activities WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (filters?.entity_type) {
      query += ` AND entity_type = $${paramIndex++}`;
      params.push(filters.entity_type);
    }

    if (filters?.entity_id) {
      query += ` AND entity_id = $${paramIndex++}`;
      params.push(filters.entity_id);
    }

    if (filters?.action) {
      query += ` AND action = $${paramIndex++}`;
      params.push(filters.action);
    }

    if (filters?.actor_id) {
      query += ` AND actor_id = $${paramIndex++}`;
      params.push(filters.actor_id);
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    return result.rows;
  }

  async getEntityActivities(entityType: string, entityId: string): Promise<Activity[]> {
    const result = await pool.query(
      `SELECT * FROM activities
       WHERE entity_type = $1 AND entity_id = $2
       ORDER BY created_at DESC`,
      [entityType, entityId]
    );

    return result.rows;
  }

  async getRecentActivities(limit: number = 20): Promise<Activity[]> {
    const result = await pool.query(
      'SELECT * FROM activities ORDER BY created_at DESC LIMIT $1',
      [limit]
    );

    return result.rows;
  }

  async getActivityStats(): Promise<Record<string, any>> {
    const result = await pool.query(`
      SELECT
        COUNT(*) as total_activities,
        COUNT(DISTINCT entity_id) as unique_entities,
        COUNT(DISTINCT actor_id) as unique_actors,
        json_object_agg(action, action_count) as actions_breakdown
      FROM (
        SELECT action, COUNT(*) as action_count
        FROM activities
        GROUP BY action
      ) t
    `);

    return result.rows[0];
  }
}

export default new ActivityService();
