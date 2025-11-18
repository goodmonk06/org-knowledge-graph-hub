import pool from './pool';

const migrations = [
  `
  CREATE TABLE IF NOT EXISTS nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(50) NOT NULL CHECK (type IN ('person', 'project', 'doc', 'system', 'other')),
    name VARCHAR(255) NOT NULL,
    meta_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_nodes_type ON nodes(type);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_nodes_name ON nodes(name);
  `,
  `
  CREATE TABLE IF NOT EXISTS edges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_id UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    to_id UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    relation_type VARCHAR(100) NOT NULL,
    meta_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT different_nodes CHECK (from_id != to_id)
  );
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_edges_from_id ON edges(from_id);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_edges_to_id ON edges(to_id);
  `,
  `
  CREATE INDEX IF NOT EXISTS idx_edges_relation_type ON edges(relation_type);
  `,
  `
  CREATE OR REPLACE FUNCTION update_updated_at_column()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
  END;
  $$ language 'plpgsql';
  `,
  `
  DROP TRIGGER IF EXISTS update_nodes_updated_at ON nodes;
  `,
  `
  CREATE TRIGGER update_nodes_updated_at
    BEFORE UPDATE ON nodes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
  `,
];

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('Starting database migration...');

    for (const migration of migrations) {
      await client.query(migration);
    }

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch(console.error);
