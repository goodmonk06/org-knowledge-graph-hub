import pool from './pool';
import { logger } from '../lib/logger';
import { NodeType } from '../types';
import tagService from '../services/tag.service';
import commentService from '../services/comment.service';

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

interface SeedTag {
  name: string;
  color: string;
  description: string;
}

interface SeedComment {
  node_name: string;
  author_name: string;
  content: string;
}

const seedTags: SeedTag[] = [
  { name: 'critical', color: '#ef4444', description: 'Critical priority items' },
  { name: 'active', color: '#10b981', description: 'Currently active' },
  { name: 'archived', color: '#6b7280', description: 'Archived items' },
  { name: 'frontend', color: '#3b82f6', description: 'Frontend related' },
  { name: 'backend', color: '#8b5cf6', description: 'Backend related' },
  { name: 'infrastructure', color: '#f59e0b', description: 'Infrastructure and DevOps' },
  { name: 'security', color: '#dc2626', description: 'Security related' },
  { name: 'performance', color: '#059669', description: 'Performance optimization' },
  { name: 'documentation', color: '#0ea5e9', description: 'Documentation' },
  { name: 'experimental', color: '#ec4899', description: 'Experimental features' },
];

const seedNodes: SeedNode[] = [
  // People - Engineering
  {
    type: 'person',
    name: 'Alice Johnson',
    meta_json: {
      role: 'Engineering Manager',
      email: 'alice@company.com',
      department: 'Engineering',
      location: 'San Francisco',
      start_date: '2020-01-15',
    },
  },
  {
    type: 'person',
    name: 'Bob Smith',
    meta_json: {
      role: 'Senior Software Engineer',
      email: 'bob@company.com',
      department: 'Engineering',
      location: 'San Francisco',
      skills: ['TypeScript', 'React', 'Node.js'],
    },
  },
  {
    type: 'person',
    name: 'Carol Davis',
    meta_json: {
      role: 'Product Manager',
      email: 'carol@company.com',
      department: 'Product',
      location: 'New York',
    },
  },
  {
    type: 'person',
    name: 'David Chen',
    meta_json: {
      role: 'Software Engineer',
      email: 'david@company.com',
      department: 'Engineering',
      skills: ['Python', 'Go', 'Kubernetes'],
    },
  },
  {
    type: 'person',
    name: 'Emma Wilson',
    meta_json: {
      role: 'Tech Lead',
      email: 'emma@company.com',
      department: 'Engineering',
      skills: ['System Design', 'Architecture', 'Microservices'],
    },
  },
  {
    type: 'person',
    name: 'Frank Martinez',
    meta_json: {
      role: 'DevOps Engineer',
      email: 'frank@company.com',
      department: 'Engineering',
      skills: ['Docker', 'Kubernetes', 'Terraform', 'AWS'],
    },
  },
  {
    type: 'person',
    name: 'Grace Lee',
    meta_json: {
      role: 'UX Designer',
      email: 'grace@company.com',
      department: 'Design',
    },
  },
  {
    type: 'person',
    name: 'Henry Park',
    meta_json: {
      role: 'Data Scientist',
      email: 'henry@company.com',
      department: 'Data',
      skills: ['Python', 'ML', 'Statistics'],
    },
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
      budget: 500000,
      phase: 'Phase 3',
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
  {
    type: 'project',
    name: 'ML Recommendation Engine',
    meta_json: {
      status: 'active',
      start_date: '2024-02-01',
      description: 'Machine learning powered recommendation system',
      priority: 'high',
      tech_stack: ['Python', 'TensorFlow', 'Redis'],
    },
  },
  {
    type: 'project',
    name: 'Security Audit 2024',
    meta_json: {
      status: 'active',
      start_date: '2024-04-01',
      description: 'Comprehensive security audit and remediation',
      priority: 'critical',
    },
  },

  // Documents
  {
    type: 'doc',
    name: 'Architecture Decision: Graph Database Selection',
    meta_json: {
      type: 'ADR',
      adr_number: '001',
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
  {
    type: 'doc',
    name: 'Security Best Practices Guide',
    meta_json: {
      type: 'Guide',
      date: '2024-04-05',
      version: '3.0',
      url: 'https://docs.company.com/security/best-practices',
    },
  },
  {
    type: 'doc',
    name: 'ML Model Training Playbook',
    meta_json: {
      type: 'Playbook',
      date: '2024-02-15',
      url: 'https://docs.company.com/ml/training',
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
      hosted: 'AWS RDS',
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
      users: 50000,
    },
  },
  {
    type: 'system',
    name: 'Redis Cache',
    meta_json: {
      version: '7.0',
      environment: 'production',
      hosted: 'AWS ElastiCache',
    },
  },
  {
    type: 'system',
    name: 'Kubernetes Cluster',
    meta_json: {
      version: '1.28',
      environment: 'production',
      nodes: 12,
      hosted: 'AWS EKS',
    },
  },
  {
    type: 'system',
    name: 'Elasticsearch',
    meta_json: {
      version: '8.0',
      environment: 'production',
      use_case: 'Search and Analytics',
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
  { from_name: 'Grace Lee', to_name: 'Mobile App v2', relation_type: 'designs' },
  { from_name: 'Henry Park', to_name: 'ML Recommendation Engine', relation_type: 'leads' },
  { from_name: 'Frank Martinez', to_name: 'Security Audit 2024', relation_type: 'leads' },
  { from_name: 'Emma Wilson', to_name: 'Security Audit 2024', relation_type: 'contributes_to' },

  // People authoring documents
  { from_name: 'Alice Johnson', to_name: 'Architecture Decision: Graph Database Selection', relation_type: 'authored' },
  { from_name: 'Bob Smith', to_name: 'Knowledge Graph API Specification', relation_type: 'authored' },
  { from_name: 'Carol Davis', to_name: 'Mobile App Design Guidelines', relation_type: 'authored' },
  { from_name: 'Grace Lee', to_name: 'Mobile App Design Guidelines', relation_type: 'authored' },
  { from_name: 'Alice Johnson', to_name: 'Q1 2024 Engineering Roadmap', relation_type: 'authored' },
  { from_name: 'Frank Martinez', to_name: 'Security Best Practices Guide', relation_type: 'authored' },
  { from_name: 'Henry Park', to_name: 'ML Model Training Playbook', relation_type: 'authored' },

  // Documents linked to projects
  { from_name: 'Architecture Decision: Graph Database Selection', to_name: 'Knowledge Graph Platform', relation_type: 'documents' },
  { from_name: 'Knowledge Graph API Specification', to_name: 'Knowledge Graph Platform', relation_type: 'documents' },
  { from_name: 'Mobile App Design Guidelines', to_name: 'Mobile App v2', relation_type: 'documents' },
  { from_name: 'Q1 2024 Engineering Roadmap', to_name: 'Knowledge Graph Platform', relation_type: 'references' },
  { from_name: 'Q1 2024 Engineering Roadmap', to_name: 'API Gateway Refactor', relation_type: 'references' },
  { from_name: 'Security Best Practices Guide', to_name: 'Security Audit 2024', relation_type: 'documents' },
  { from_name: 'ML Model Training Playbook', to_name: 'ML Recommendation Engine', relation_type: 'documents' },

  // Projects depending on systems
  { from_name: 'Knowledge Graph Platform', to_name: 'PostgreSQL Database', relation_type: 'depends_on' },
  { from_name: 'Knowledge Graph Platform', to_name: 'GraphQL API', relation_type: 'integrates_with' },
  { from_name: 'API Gateway Refactor', to_name: 'GraphQL API', relation_type: 'updates' },
  { from_name: 'API Gateway Refactor', to_name: 'Kubernetes Cluster', relation_type: 'deploys_to' },
  { from_name: 'Mobile App v2', to_name: 'React Native App', relation_type: 'replaces' },
  { from_name: 'Mobile App v2', to_name: 'GraphQL API', relation_type: 'consumes' },
  { from_name: 'ML Recommendation Engine', to_name: 'Redis Cache', relation_type: 'uses' },
  { from_name: 'ML Recommendation Engine', to_name: 'Elasticsearch', relation_type: 'uses' },

  // People relationships
  { from_name: 'Alice Johnson', to_name: 'Bob Smith', relation_type: 'manages' },
  { from_name: 'Alice Johnson', to_name: 'David Chen', relation_type: 'manages' },
  { from_name: 'Alice Johnson', to_name: 'Emma Wilson', relation_type: 'collaborates_with' },
  { from_name: 'Bob Smith', to_name: 'David Chen', relation_type: 'mentors' },
  { from_name: 'Emma Wilson', to_name: 'Frank Martinez', relation_type: 'collaborates_with' },
];

const seedComments: SeedComment[] = [
  {
    node_name: 'Knowledge Graph Platform',
    author_name: 'Bob Smith',
    content: 'Phase 2 implementation is going well. We should consider adding GraphQL support in Phase 3.',
  },
  {
    node_name: 'Knowledge Graph Platform',
    author_name: 'Alice Johnson',
    content: 'Agreed! Let\'s add that to the Phase 3 planning doc.',
  },
  {
    node_name: 'Mobile App v2',
    author_name: 'Grace Lee',
    content: 'The new design mockups are ready for review. Check them out in Figma!',
  },
  {
    node_name: 'Security Audit 2024',
    author_name: 'Frank Martinez',
    content: 'Found 3 critical vulnerabilities in the auth service. Working on patches.',
  },
];

async function seedPhase3() {
  const client = await pool.connect();

  try {
    logger.info('Starting Phase 3 database seeding...');

    // Clear existing data
    await client.query('DELETE FROM activities');
    await client.query('DELETE FROM comments');
    await client.query('DELETE FROM bookmarks');
    await client.query('DELETE FROM node_tags');
    await client.query('DELETE FROM tags');
    await client.query('DELETE FROM edges');
    await client.query('DELETE FROM nodes');
    logger.info('Cleared existing data');

    // Create tags
    const tagMap = new Map<string, string>();
    for (const tag of seedTags) {
      const createdTag = await tagService.createTag(tag);
      tagMap.set(tag.name, createdTag.id);
    }
    logger.info(`Created ${seedTags.length} tags`);

    // Create nodes
    const nodeMap = new Map<string, string>();
    for (const node of seedNodes) {
      const result = await client.query(
        'INSERT INTO nodes (type, name, meta_json) VALUES ($1, $2, $3) RETURNING id',
        [node.type, node.name, JSON.stringify(node.meta_json)]
      );
      nodeMap.set(node.name, result.rows[0].id);
    }
    logger.info(`Created ${seedNodes.length} nodes`);

    // Create edges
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
      }
    }
    logger.info(`Created ${edgeCount} edges`);

    // Tag nodes
    const taggings = [
      { node: 'Knowledge Graph Platform', tags: ['active', 'critical', 'backend'] },
      { node: 'API Gateway Refactor', tags: ['active', 'backend', 'infrastructure'] },
      { node: 'Mobile App v2', tags: ['active', 'frontend'] },
      { node: 'ML Recommendation Engine', tags: ['active', 'experimental'] },
      { node: 'Security Audit 2024', tags: ['critical', 'security'] },
      { node: 'Architecture Decision: Graph Database Selection', tags: ['documentation'] },
      { node: 'Security Best Practices Guide', tags: ['documentation', 'security'] },
    ];

    for (const tagging of taggings) {
      const nodeId = nodeMap.get(tagging.node);
      if (nodeId) {
        for (const tagName of tagging.tags) {
          const tagId = tagMap.get(tagName);
          if (tagId) {
            await tagService.tagNode(nodeId, tagId);
          }
        }
      }
    }
    logger.info('Tagged nodes with categories');

    // Create comments
    for (const comment of seedComments) {
      const nodeId = nodeMap.get(comment.node_name);
      if (nodeId) {
        await commentService.createComment({
          node_id: nodeId,
          author_name: comment.author_name,
          content: comment.content,
        });
      }
    }
    logger.info(`Created ${seedComments.length} comments`);

    // Show statistics
    const stats = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM nodes) as total_nodes,
        (SELECT COUNT(*) FROM edges) as total_edges,
        (SELECT COUNT(*) FROM tags) as total_tags,
        (SELECT COUNT(*) FROM activities) as total_activities,
        (SELECT COUNT(*) FROM comments) as total_comments,
        (SELECT COUNT(*) FROM nodes WHERE type = 'person') as people,
        (SELECT COUNT(*) FROM nodes WHERE type = 'project') as projects,
        (SELECT COUNT(*) FROM nodes WHERE type = 'doc') as documents,
        (SELECT COUNT(*) FROM nodes WHERE type = 'system') as systems
    `);

    logger.info('Phase 3 seeding completed successfully!');
    logger.info('Statistics:');
    logger.info('━'.repeat(40));
    logger.info(`Total Nodes:     ${stats.rows[0].total_nodes}`);
    logger.info(`Total Edges:     ${stats.rows[0].total_edges}`);
    logger.info(`Total Tags:      ${stats.rows[0].total_tags}`);
    logger.info(`Total Activities:${stats.rows[0].total_activities}`);
    logger.info(`Total Comments:  ${stats.rows[0].total_comments}`);
    logger.info(`  - People:      ${stats.rows[0].people}`);
    logger.info(`  - Projects:    ${stats.rows[0].projects}`);
    logger.info(`  - Documents:   ${stats.rows[0].documents}`);
    logger.info(`  - Systems:     ${stats.rows[0].systems}`);
    logger.info('━'.repeat(40));
  } catch (error) {
    logger.error(error, 'Phase 3 seeding failed');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seedPhase3().catch(console.error);
