import pool from '../db/pool';
import { Comment, CreateCommentInput, UpdateCommentInput } from '../types';
import activityService from './activity.service';

export class CommentService {
  async createComment(input: CreateCommentInput): Promise<Comment> {
    const { node_id, parent_id, author_id, author_name, content } = input;

    const result = await pool.query(
      `INSERT INTO comments (node_id, parent_id, author_id, author_name, content)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [node_id, parent_id, author_id, author_name, content]
    );

    const comment = result.rows[0];

    // Log activity
    await activityService.logActivity({
      entity_type: 'comment',
      entity_id: comment.id,
      action: 'commented',
      actor_id: author_id,
      actor_name,
      metadata: { node_id, parent_id },
    });

    return comment;
  }

  async getCommentById(id: string): Promise<Comment | null> {
    const result = await pool.query('SELECT * FROM comments WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async getNodeComments(nodeId: string): Promise<Comment[]> {
    // Get all comments for a node
    const result = await pool.query(
      `SELECT * FROM comments
       WHERE node_id = $1
       ORDER BY created_at ASC`,
      [nodeId]
    );

    const comments = result.rows;

    // Build threaded structure
    return this.buildCommentTree(comments);
  }

  private buildCommentTree(comments: Comment[]): Comment[] {
    const commentMap = new Map<string, Comment>();
    const rootComments: Comment[] = [];

    // First pass: create map
    comments.forEach((comment) => {
      commentMap.set(comment.id, { ...comment, replies: [] });
    });

    // Second pass: build tree
    comments.forEach((comment) => {
      const node = commentMap.get(comment.id)!;

      if (comment.parent_id) {
        const parent = commentMap.get(comment.parent_id);
        if (parent) {
          if (!parent.replies) parent.replies = [];
          parent.replies.push(node);
        } else {
          // Parent not found, treat as root
          rootComments.push(node);
        }
      } else {
        rootComments.push(node);
      }
    });

    return rootComments;
  }

  async updateComment(id: string, input: UpdateCommentInput): Promise<Comment | null> {
    const result = await pool.query(
      `UPDATE comments
       SET content = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [input.content, id]
    );

    if (result.rows[0]) {
      const comment = result.rows[0];

      await activityService.logActivity({
        entity_type: 'comment',
        entity_id: id,
        action: 'updated',
        actor_id: comment.author_id,
        actor_name: comment.author_name,
      });
    }

    return result.rows[0] || null;
  }

  async deleteComment(id: string): Promise<boolean> {
    const comment = await this.getCommentById(id);

    const result = await pool.query('DELETE FROM comments WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount && result.rowCount > 0 && comment) {
      await activityService.logActivity({
        entity_type: 'comment',
        entity_id: id,
        action: 'deleted',
        actor_id: comment.author_id,
        actor_name: comment.author_name,
      });
      return true;
    }

    return false;
  }

  async getCommentCount(nodeId: string): Promise<number> {
    const result = await pool.query('SELECT COUNT(*) FROM comments WHERE node_id = $1', [nodeId]);
    return parseInt(result.rows[0].count, 10);
  }
}

export default new CommentService();
