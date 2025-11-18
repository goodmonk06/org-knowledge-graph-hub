import pool from './pool';
import { NodeType } from '../types';

interface SeedNode {
  type: NodeType;
  name: string;
  meta_json: Record<string, any>;
}

interface SeedEdge {
  from_name: string;
  to_name: string;
  relation_type: string;
  meta_json?: Record<string, any>;
}

const seedNodes: SeedNode[] = [
  // People
  {
    type: 'person',
    name: 'Alice Johnson',
    meta_json: { role: 'Engineering Manager', email: 'alice@company.com', department: 'Engineering' },
  },
  {
    type: 'person',
    name: 'Bob Smith',
    meta_json: { role: 'Senior Software Engineer', email: 'bob@company.com', department: 'Engineering' },
  },
  {
    type: 'person',
    name: 'Carol Davis',
    meta_json: { role: 'Product Manager', email: 'carol@company.com', department: 'Product' },
  },
  {
    type: 'person',
    name: 'David Chen',
    meta_json: { role: 'Software Engineer', email: 'david@company.com', department: 'Engineering' },
  },
  {
    type: 'person',
    name: 'Emma Wilson',
    meta_json: { role: 'Tech Lead', email: 'emma@company.com', department: 'Engineering' },
  },

  // Projects
  {
    type: 'project',
    name: 'Knowledge Graph Platform',
    meta_json: {
      status: 'active',
      start_date: '2024-01-15',
      description: 'Building a knowledge graph system for the organization',
      priority: 'high',
    },
  },
  {
    type: 'project',
    name: 'API Gateway Refactor',
    meta_json: {
      status: 'active',
      start_date: '2024-03-01',
      description: 'Modernizing our API gateway infrastructure',
      priority: 'medium',
    },
  },
  {
    type: 'project',
    name: 'Mobile App v2',
    meta_json: {
      status: 'planning',
      start_date: '2024-06-01',
      description: 'Next generation mobile application',
      priority: 'high',
    },
  },

  // Documents
  {
    type: 'doc',
    name: 'Architecture Decision: Graph Database Selection',
    meta_json: {
      type: 'ADR',
      date: '2024-01-20',
      status: 'accepted',
      url: 'https://docs.company.com/adr/001',
    },
  },
  {
    type: 'doc',
    name: 'Knowledge Graph API Specification',
    meta_json: {
      type: 'API Spec',
      date: '2024-02-01',
      version: '1.0',
      url: 'https://docs.company.com/specs/kg-api',
    },
  },
  {
    type: 'doc',
    name: 'Mobile App Design Guidelines',
    meta_json: {
      type: 'Design Doc',
      date: '2024-05-15',
      version: '2.0',
      url: 'https://docs.company.com/design/mobile-v2',
    },
  },
  {
    type: 'doc',
    name: 'Q1 2024 Engineering Roadmap',
    meta_json: {
      type: 'Planning',
      date: '2024-01-01',
      quarter: 'Q1 2024',
    },
  },

  // Systems
  {
    type: 'system',
    name: 'PostgreSQL Database',
    meta_json: {
      version: '16',
      environment: 'production',
      url: 'postgres.company.internal',
    },
  },
  {
    type: 'system',
    name: 'GraphQL API',
    meta_json: {
      version: '2.0',
      environment: 'production',
      url: 'api.company.com/graphql',
    },
  },
  {
    type: 'system',
    name: 'React Native App',
    meta_json: {
      version: '1.5',
      platform: 'iOS/Android',
    },
  },
];

const seedEdges: SeedEdge[] = [
  // People working on projects
  { from_name: 'Alice Johnson', to_name: 'Knowledge Graph Platform', relation_type: 'manages' },
  { from_name: 'Bob Smith', to_name: 'Knowledge Graph Platform', relation_type: 'works_on' },
  { from_name: 'David Chen', to_name: 'Knowledge Graph Platform', relation_type: 'works_on' },
  { from_name: 'Emma Wilson', to_name: 'API Gateway Refactor', relation_type: 'leads' },
  { from_name: 'Bob Smith', to_name: 'API Gateway Refactor', relation_type: 'works_on' },
  { from_name: 'Carol Davis', to_name: 'Mobile App v2', relation_type: 'owns' },
  { from_name: 'David Chen', to_name: 'Mobile App v2', relation_type: 'works_on' },

  // People authoring documents
  { from_name: 'Alice Johnson', to_name: 'Architecture Decision: Graph Database Selection', relation_type: 'authored' },
  { from_name: 'Bob Smith', to_name: 'Knowledge Graph API Specification', relation_type: 'authored' },
  { from_name: 'Carol Davis', to_name: 'Mobile App Design Guidelines', relation_type: 'authored' },
  { from_name: 'Alice Johnson', to_name: 'Q1 2024 Engineering Roadmap', relation_type: 'authored' },

  // Documents linked to projects
  { from_name: 'Architecture Decision: Graph Database Selection', to_name: 'Knowledge Graph Platform', relation_type: 'documents' },
  { from_name: 'Knowledge Graph API Specification', to_name: 'Knowledge Graph Platform', relation_type: 'documents' },
  { from_name: 'Mobile App Design Guidelines', to_name: 'Mobile App v2', relation_type: 'documents' },
  { from_name: 'Q1 2024 Engineering Roadmap', to_name: 'Knowledge Graph Platform', relation_type: 'references' },
  { from_name: 'Q1 2024 Engineering Roadmap', to_name: 'API Gateway Refactor', relation_type: 'references' },

  // Projects depending on systems
  { from_name: 'Knowledge Graph Platform', to_name: 'PostgreSQL Database', relation_type: 'depends_on' },
  { from_name: 'Knowledge Graph Platform', to_name: 'GraphQL API', relation_type: 'integrates_with' },
  { from_name: 'API Gateway Refactor', to_name: 'GraphQL API', relation_type: 'updates' },
  { from_name: 'Mobile App v2', to_name: 'React Native App', relation_type: 'replaces' },
  { from_name: 'Mobile App v2', to_name: 'GraphQL API', relation_type: 'consumes' },

  // People relationships
  { from_name: 'Alice Johnson', to_name: 'Bob Smith', relation_type: 'manages' },
  { from_name: 'Alice Johnson', to_name: 'David Chen', relation_type: 'manages' },
  { from_name: 'Alice Johnson', to_name: 'Emma Wilson', relation_type: 'collaborates_with' },
  { from_name: 'Bob Smith', to_name: 'David Chen', relation_type: 'mentors' },
];

async function seed() {
  const client = await pool.connect();

  try {
    console.log('Starting database seeding...');

    // Clear existing data
    await client.query('DELETE FROM edges');
    await client.query('DELETE FROM nodes');
    console.log('Cleared existing data');

    // Insert nodes
    const nodeMap = new Map<string, string>();

    for (const node of seedNodes) {
      const result = await client.query(
        'INSERT INTO nodes (type, name, meta_json) VALUES ($1, $2, $3) RETURNING id',
        [node.type, node.name, JSON.stringify(node.meta_json)]
      );
      nodeMap.set(node.name, result.rows[0].id);
    }

    console.log(`Inserted ${seedNodes.length} nodes`);

    // Insert edges
    let edgeCount = 0;
    for (const edge of seedEdges) {
      const fromId = nodeMap.get(edge.from_name);
      const toId = nodeMap.get(edge.to_name);

      if (fromId && toId) {
        await client.query(
          'INSERT INTO edges (from_id, to_id, relation_type, meta_json) VALUES ($1, $2, $3, $4)',
          [fromId, toId, edge.relation_type, JSON.stringify(edge.meta_json || {})]
        );
        edgeCount++;
      } else {
        console.warn(`Skipping edge: ${edge.from_name} -> ${edge.to_name} (node not found)`);
      }
    }

    console.log(`Inserted ${edgeCount} edges`);

    // Show statistics
    const stats = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM nodes) as total_nodes,
        (SELECT COUNT(*) FROM edges) as total_edges,
        (SELECT COUNT(*) FROM nodes WHERE type = 'person') as people,
        (SELECT COUNT(*) FROM nodes WHERE type = 'project') as projects,
        (SELECT COUNT(*) FROM nodes WHERE type = 'doc') as documents,
        (SELECT COUNT(*) FROM nodes WHERE type = 'system') as systems
    `);

    console.log('\nDatabase seeding completed successfully!');
    console.log('\nStatistics:');
    console.log('━'.repeat(40));
    console.log(`Total Nodes:    ${stats.rows[0].total_nodes}`);
    console.log(`Total Edges:    ${stats.rows[0].total_edges}`);
    console.log(`  - People:     ${stats.rows[0].people}`);
    console.log(`  - Projects:   ${stats.rows[0].projects}`);
    console.log(`  - Documents:  ${stats.rows[0].documents}`);
    console.log(`  - Systems:    ${stats.rows[0].systems}`);
    console.log('━'.repeat(40));
  } catch (error) {
    console.error('Seeding failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(console.error);
