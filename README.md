# Organization Knowledge Graph Hub

A production-ready knowledge graph platform for managing and visualizing relationships between people, projects, documents, and systems in your organization.

![Knowledge Graph](https://img.shields.io/badge/Graph-Knowledge%20Graph-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)
![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)

## Overview

The Organization Knowledge Graph Hub is a **foundational infrastructure component** for building AI-driven community and organizational operating systems. It serves as a central nervous system for tracking relationships, dependencies, and connections across all organizational entities.

### Why This Exists

Modern organizations struggle with:
- **Knowledge Silos**: Information scattered across documents, wikis, and people's minds
- **Lost Context**: Decisions made without understanding dependencies
- **Discovery Problems**: Finding who knows what, or what depends on what
- **Change Impact**: Understanding ripple effects across projects and systems

This platform provides a **flexible, queryable graph database** that makes organizational knowledge discoverable, traceable, and actionable.

## Features

### Core Capabilities

✅ **Flexible Graph Model**: Nodes (people, projects, docs, systems) and edges (relationships)
✅ **Graph Queries**: BFS-based neighborhood queries with configurable depth (1-5 hops)
✅ **Interactive Visualization**: Force-directed graph with zoom, pan, click navigation
✅ **RESTful API**: Full CRUD operations with comprehensive validation
✅ **Type Safety**: End-to-end TypeScript from database to UI

### Phase 3 Extensions

🔥 **Tags System**: Categorize nodes with color-coded tags
🔥 **Activity Log**: Complete audit trail of all changes (who, what, when)
🔥 **Comments**: Threaded discussions on any node
🔥 **Bookmarks**: User favorites with notes
🔥 **Full-Text Search**: PostgreSQL FTS with automatic indexing
🔥 **Event System**: Pub/sub for graph changes
🔥 **Adapters**: Pluggable integrations (notifications, search, storage, auth, analytics)
🔥 **CLI Tools**: Administrative commands for stats, exports, imports

### Quality & DX

✅ **Validation**: Zod schemas for all inputs with detailed errors
✅ **Error Handling**: Centralized error handler with consistent responses
✅ **Logging**: Structured logging with Pino (pretty in dev, JSON in prod)
✅ **Metrics**: Pluggable metrics (counters, gauges, histograms)
✅ **Testing**: Vitest with meaningful tests and coverage reporting
✅ **Docker**: Full containerization with multi-stage builds
✅ **Documentation**: Comprehensive guides and API references

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd org-knowledge-graph-hub

# Build and start everything
docker-compose up -d

# Run migrations and seed data
docker exec knowledge-graph-backend npm run db:setup

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
# Health Check: http://localhost:3001/health
```

### Option 2: Local Development

```bash
# Install dependencies
npm install

# Start PostgreSQL
npm run db:up

# Setup database (migrate + seed)
npm run db:setup

# Start development servers (backend + frontend)
npm run dev

# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
```

### Option 3: Backend Only

```bash
cd backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start PostgreSQL (or use existing instance)
docker run -d \
  -e POSTGRES_DB=knowledge_graph \
  -e POSTGRES_USER=graph_user \
  -e POSTGRES_PASSWORD=graph_password \
  -p 5432:5432 \
  postgres:16-alpine

# Run migrations
npm run db:migrate
npm run db:migrate:phase3

# Seed data
npm run db:seed:phase3

# Start server
npm run dev
```

## Architecture

### System Overview

```
┌─────────────────┐
│  Next.js UI     │  Interactive graph visualization
└────────┬────────┘
         │ HTTP/JSON
         ▼
┌─────────────────┐
│  Fastify API    │  RESTful endpoints + validation
└────────┬────────┘
         │ SQL
         ▼
┌─────────────────┐
│  PostgreSQL     │  Graph storage + full-text search
└─────────────────┘
```

### Tech Stack

**Backend:**
- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Fastify 4.x (high-performance, schema-based)
- **Database**: PostgreSQL 16 (adjacency list + recursive CTEs)
- **Validation**: Zod (type-safe schema validation)
- **Logging**: Pino (structured, high-performance)
- **Testing**: Vitest (fast, modern)

**Frontend:**
- **Framework**: Next.js 14 (App Router)
- **UI**: React 18 + Tailwind CSS
- **Visualization**: react-force-graph-2d
- **State**: SWR (stale-while-revalidate)
- **TypeScript**: Strict mode enabled

### Data Model

**Core Entities:**

```typescript
// Nodes - vertices in the graph
interface Node {
  id: UUID;
  type: 'person' | 'project' | 'doc' | 'system' | 'other';
  name: string;
  meta_json: Record<string, any>;  // Flexible metadata
  search_vector: tsvector;         // Full-text search
  created_at: timestamp;
  updated_at: timestamp;
}

// Edges - directed relationships
interface Edge {
  id: UUID;
  from_id: UUID;
  to_id: UUID;
  relation_type: string;  // works_on, authored, depends_on, etc.
  meta_json: Record<string, any>;
  created_at: timestamp;
}
```

**Extended Entities (Phase 3):**

```typescript
// Tags - categorization
interface Tag {
  id: UUID;
  name: string;
  color: string;  // Hex color
  description: string;
}

// Activities - audit log
interface Activity {
  id: UUID;
  entity_type: 'node' | 'edge' | 'tag' | 'comment';
  entity_id: UUID;
  action: 'created' | 'updated' | 'deleted' | 'tagged' | ...;
  actor_id?: UUID;
  actor_name?: string;
  changes?: JSONB;  // Diff of changes
  created_at: timestamp;
}

// Comments - discussions
interface Comment {
  id: UUID;
  node_id: UUID;
  parent_id?: UUID;  // For threading
  author_name: string;
  content: text;
  created_at: timestamp;
}

// Bookmarks - user favorites
interface Bookmark {
  id: UUID;
  node_id: UUID;
  user_id?: UUID;
  notes?: text;
  created_at: timestamp;
}
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed architecture documentation.

## API Reference

### Nodes

```bash
# Create a node
POST /nodes
{
  "type": "person",
  "name": "Alice Johnson",
  "meta_json": {
    "role": "Engineering Manager",
    "email": "alice@company.com"
  }
}

# Get a node
GET /nodes/:id

# List nodes
GET /nodes?type=person&limit=50&offset=0

# Search nodes
GET /nodes/search?q=alice

# Update a node
PATCH /nodes/:id
{
  "name": "Alice Smith",
  "meta_json": { "role": "VP Engineering" }
}

# Delete a node
DELETE /nodes/:id
```

### Edges

```bash
# Create an edge
POST /edges
{
  "from_id": "uuid-1",
  "to_id": "uuid-2",
  "relation_type": "works_on",
  "meta_json": { "since": "2024-01-01" }
}

# Get edges
GET /edges?node_id=uuid           # All edges for a node
GET /edges?relation_type=works_on # By relation type

# Delete an edge
DELETE /edges/:id
```

### Graph Queries

```bash
# Get neighborhood of a node
GET /graph?id=uuid&depth=2

# Returns:
{
  "center_node": { ... },
  "nodes": [ ... ],     # All nodes within depth
  "edges": [ ... ],     # All edges between them
  "depth": 2
}

# Get graph statistics
GET /graph/stats
```

### Tags (Phase 3)

```bash
# Create a tag
POST /tags
{
  "name": "critical",
  "color": "#ef4444",
  "description": "Critical priority items"
}

# Tag a node
POST /nodes/:nodeId/tags/:tagId

# Get node's tags
GET /nodes/:nodeId/tags

# Get all nodes with a tag
GET /tags/:tagId/nodes
```

### Activities (Phase 3)

```bash
# Get recent activities
GET /activities?limit=20

# Get activities for a specific entity
GET /activities?entity_type=node&entity_id=uuid

# Get activities by action
GET /activities?action=created
```

### Comments (Phase 3)

```bash
# Create a comment
POST /comments
{
  "node_id": "uuid",
  "author_name": "Bob Smith",
  "content": "This looks great!"
}

# Get node's comments (threaded)
GET /nodes/:nodeId/comments

# Update a comment
PATCH /comments/:id
{
  "content": "Updated comment"
}

# Delete a comment
DELETE /comments/:id
```

### Health & Metrics

```bash
# Health check
GET /health

# Metrics (dev only)
GET /metrics
```

## CLI Tools

The backend includes a powerful CLI for administrative tasks:

```bash
# Show database statistics
npm run cli -- stats

# List all nodes
npm run cli -- list-nodes

# List nodes by type
npm run cli -- list-nodes person

# List all tags
npm run cli -- list-tags

# Show recent activity
npm run cli -- recent-activity 20

# Export graph as JSON
npm run cli -- export-json > graph.json

# Help
npm run cli -- help
```

## Development

### Project Structure

```
org-knowledge-graph-hub/
├── backend/                 # Fastify API server
│   ├── src/
│   │   ├── adapters/       # External system integrations
│   │   ├── cli/            # CLI commands
│   │   ├── config/         # Configuration
│   │   ├── db/             # Database, migrations, seeds
│   │   ├── lib/            # Shared utilities
│   │   │   ├── errors.ts   # Error classes
│   │   │   ├── events.ts   # Event bus
│   │   │   ├── logger.ts   # Logging
│   │   │   ├── metrics.ts  # Metrics
│   │   │   └── validation.ts # Zod schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── types/          # TypeScript types
│   ├── Dockerfile
│   └── package.json
├── frontend/               # Next.js application
│   ├── src/
│   │   ├── app/           # Next.js App Router pages
│   │   ├── components/    # React components
│   │   ├── lib/           # API client, utilities
│   │   └── types/         # TypeScript types
│   ├── Dockerfile
│   └── package.json
├── docs/                  # Documentation
│   ├── ARCHITECTURE.md    # System architecture
│   └── PHASE3_OVERVIEW.md # Project roadmap
├── docker-compose.yml     # Production compose
├── docker-compose.dev.yml # Development compose
├── CHANGELOG.md           # Version history
└── package.json           # Monorepo root
```

### Available Scripts

**Root level:**
```bash
npm run dev              # Start backend + frontend
npm run build            # Build both apps
npm test                 # Run all tests
npm run lint             # Lint code
npm run typecheck        # TypeScript checking
npm run db:up            # Start PostgreSQL
npm run db:setup         # Migrate + seed database
npm run docker:build     # Build Docker images
npm run docker:up        # Start full stack
```

**Backend:**
```bash
cd backend
npm run dev              # Development server with watch
npm run build            # TypeScript compilation
npm run start            # Production server
npm test                 # Run tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
npm run lint             # ESLint
npm run format           # Prettier
npm run db:migrate       # Run base migrations
npm run db:migrate:phase3 # Run Phase 3 migrations
npm run db:seed:phase3   # Seed database
npm run cli -- <cmd>     # Run CLI commands
```

**Frontend:**
```bash
cd frontend
npm run dev              # Development server
npm run build            # Production build
npm run start            # Serve production build
```

### Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Specific test file
npm test validation.test.ts
```

### Environment Variables

Create `backend/.env` from `.env.example`:

```env
PORT=3001
DATABASE_URL=postgresql://graph_user:graph_password@localhost:5432/knowledge_graph
NODE_ENV=development
LOG_LEVEL=debug
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Use Cases

### 1. Decision Log Integration

Track architectural decision records (ADRs) and their impact:

```typescript
// Create an ADR document
const adr = await api.createNode({
  type: 'doc',
  name: 'ADR-015: Microservices Architecture',
  meta_json: {
    type: 'ADR',
    status: 'accepted',
    date: '2024-01-15',
  }
});

// Link author
await api.createEdge({
  from_id: aliceId,
  to_id: adr.id,
  relation_type: 'authored',
});

// Link affected systems
await api.createEdge({
  from_id: adr.id,
  to_id: apiGatewayId,
  relation_type: 'documents',
});

// Tag it
await tagService.tagNode(adr.id, 'critical');

// Add comment
await commentService.createComment({
  node_id: adr.id,
  author_name: 'Bob Smith',
  content: 'We should review this quarterly',
});
```

### 2. Team Topology Mapping

Visualize team structures and cross-team dependencies:

```typescript
// Query all projects a person works on
const graph = await api.getGraph(personId, 1);

// Find all dependencies of a project
const deps = await api.getGraph(projectId, 2);

// See who's working on what
const activities = await activityService.getActivities(50, 0, {
  entity_type: 'edge',
  action: 'created',
});
```

### 3. Documentation Discovery

Find all documentation related to a project or system:

```typescript
// Query the graph
const graph = await api.getGraph(systemId, 2);

// Filter for docs
const docs = graph.nodes.filter(n => n.type === 'doc');

// Get comments on each doc
for (const doc of docs) {
  const comments = await commentService.getNodeComments(doc.id);
  console.log(`${doc.name} has ${comments.length} comments`);
}
```

### 4. Impact Analysis

Understand change impact before making decisions:

```typescript
// Find everything that depends on a system
const affected = await api.getGraph(systemId, 3);

// Filter by relation type
const directDeps = affected.edges.filter(
  e => e.to_id === systemId && e.relation_type === 'depends_on'
);

// Get activity history
const history = await activityService.getEntityActivities('node', systemId);
```

## Extension & Integration

### Event System

Subscribe to graph changes:

```typescript
import { eventBus } from './lib/events';

// React to node creation
eventBus.on('node.created', async (event) => {
  console.log('New node:', event.payload);
  // Send notification, update cache, etc.
});

// React to any change
eventBus.onAny(async (event) => {
  console.log('Event:', event.type, event.payload);
});
```

### Adapters

Swap implementations for external integrations:

```typescript
import { adapters } from './adapters';

// Custom notification adapter
class SlackNotificationAdapter implements INotificationAdapter {
  async notify(params) {
    await slackClient.postMessage({
      channel: params.recipient,
      text: params.message,
    });
  }
}

// Register
adapters.register('notification', new SlackNotificationAdapter());

// Use
const notifier = adapters.get('notification');
await notifier.notify({
  recipient: '#engineering',
  subject: 'New ADR',
  message: 'ADR-016 has been created',
});
```

### Custom Node Types

Add new entity types:

1. Update the type enum:
```typescript
export type NodeType = 'person' | 'project' | 'doc' | 'system' | 'team' | 'other';
```

2. Update DB constraint:
```sql
ALTER TABLE nodes DROP CONSTRAINT nodes_type_check;
ALTER TABLE nodes ADD CONSTRAINT nodes_type_check
  CHECK (type IN ('person', 'project', 'doc', 'system', 'team', 'other'));
```

3. Add UI colors and icons (no backend changes needed!)

## Deployment

### Docker Compose Production

```bash
# Build images
docker-compose build

# Start stack
docker-compose up -d

# Run migrations
docker exec knowledge-graph-backend npm run db:migrate
docker exec knowledge-graph-backend npm run db:migrate:phase3

# Seed data
docker exec knowledge-graph-backend npm run db:seed:phase3

# View logs
docker-compose logs -f
```

### Manual Deployment

**Backend:**
```bash
cd backend
npm run build
PORT=3001 node dist/index.js
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

### Environment Variables (Production)

```env
# Backend
DATABASE_URL=postgresql://user:pass@host:5432/dbname
PORT=3001
NODE_ENV=production
LOG_LEVEL=info

# Frontend
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

## Documentation

- [ARCHITECTURE.md](docs/ARCHITECTURE.md) - System architecture and design decisions
- [PHASE3_OVERVIEW.md](docs/PHASE3_OVERVIEW.md) - Project vision and roadmap
- [CHANGELOG.md](CHANGELOG.md) - Version history and migration guides

## Roadmap

### Phase 4 (Future)

- [ ] GraphQL API as alternative to REST
- [ ] Real-time subscriptions via WebSockets
- [ ] Advanced graph algorithms (PageRank, community detection)
- [ ] ML-powered recommendations
- [ ] Elasticsearch integration for advanced search
- [ ] Multi-tenancy support
- [ ] Time-travel queries (historical graph states)
- [ ] Import/export in multiple formats (GraphML, Cypher, etc.)
- [ ] Mobile app
- [ ] Collaborative editing

### Phase 5 (Advanced)

- [ ] Distributed graph processing
- [ ] Federated knowledge graphs
- [ ] AI agent integration for automated discovery
- [ ] Visual graph editor
- [ ] Custom query language (Cypher-like)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT

## Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/org-knowledge-graph-hub/issues)
- **Documentation**: See [docs/](docs/) directory
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/org-knowledge-graph-hub/discussions)

---

**Built with ❤️ for building better organizational knowledge systems.**
