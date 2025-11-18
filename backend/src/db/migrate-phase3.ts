import pool from './pool';
import { logger } from '../lib/logger';

const phase3Migrations = [
  // Tags table
  `
  CREATE TABLE IF NOT EXISTS tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7) DEFAULT '#3b82f6',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_tags_name ON tags(name);
  `,

  // Node-Tag relationship (many-to-many)
  `
  CREATE TABLE IF NOT EXISTS node_tags (
    node_id UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (node_id, tag_id)
  );
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_node_tags_node_id ON node_tags(node_id);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_node_tags_tag_id ON node_tags(tag_id);
  `,

  // Activities table (audit log)
  `
  CREATE TABLE IF NOT EXISTS activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('node', 'edge', 'tag', 'comment')),
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN ('created', 'updated', 'deleted', 'tagged', 'untagged', 'commented')),
    actor_id UUID,
    actor_name VARCHAR(255),
    changes JSONB,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_activities_entity ON activities(entity_type, entity_id);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_activities_actor ON activities(actor_id);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at DESC);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_activities_action ON activities(action);
  `,

  // Comments table
  `
  CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    author_id UUID,
    author_name VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_comments_node_id ON comments(node_id);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at DESC);
  `,
  `
  CREATE TRIGGER update_comments_updated_at
    BEFORE UPDATE ON comments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
  `,

  // Bookmarks table (user favorites)
  `
  CREATE TABLE IF NOT EXISTS bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    user_id UUID,
    user_name VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(node_id, user_id)
  );
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_bookmarks_node_id ON bookmarks(node_id);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks(user_id);
  `,

  // Full-text search - add tsvector column to nodes
  `
  ALTER TABLE nodes ADD COLUMN IF NOT EXISTS search_vector tsvector;
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_nodes_search_vector ON nodes USING GIN(search_vector);
  `,
  `
  CREATE OR REPLACE FUNCTION nodes_search_vector_update() RETURNS trigger AS $$
  BEGIN
    NEW.search_vector :=
      setweight(to_tsvector('english', COALESCE(NEW.name, '')), 'A') ||
      setweight(to_tsvector('english', COALESCE(NEW.meta_json::text, '')), 'B');
    RETURN NEW;
  END
  $$ LANGUAGE plpgsql;
  `,
  `
  DROP TRIGGER IF EXISTS nodes_search_vector_update_trigger ON nodes;
  `,
  `
  CREATE TRIGGER nodes_search_vector_update_trigger
    BEFORE INSERT OR UPDATE ON nodes
    FOR EACH ROW
    EXECUTE FUNCTION nodes_search_vector_update();
  `,

  // Update existing nodes to populate search_vector
  `
  UPDATE nodes SET updated_at = updated_at WHERE search_vector IS NULL;
  `,
];

async function migratePhase3() {
  const client = await pool.connect();

  try {
    logger.info('Starting Phase 3 database migrations...');

    for (const migration of phase3Migrations) {
      await client.query(migration);
    }

    logger.info('Phase 3 migrations completed successfully!');

    // Show statistics
    const stats = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM tags) as total_tags,
        (SELECT COUNT(*) FROM activities) as total_activities,
        (SELECT COUNT(*) FROM comments) as total_comments,
        (SELECT COUNT(*) FROM bookmarks) as total_bookmarks
    `);

    logger.info('Database statistics:', stats.rows[0]);
  } catch (error) {
    logger.error(error, 'Phase 3 migration failed');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

migratePhase3().catch(console.error);
