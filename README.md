# Organization Knowledge Graph Hub

A flexible knowledge graph system for managing and visualizing relationships between people, projects, documents, and systems in your organization.

![Knowledge Graph](https://img.shields.io/badge/Graph-Knowledge%20Graph-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)
![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![Next.js](https://img.shields.io/badge/Next.js-14-black)

## Overview

The Organization Knowledge Graph Hub is a simple yet powerful tool for tracking and visualizing complex relationships within your organization. It uses a flexible graph data model that can represent various entities (nodes) and their relationships (edges), making it easy to discover connections, trace dependencies, and understand your organization's knowledge landscape.

## Features

- **Flexible Node Types**: Support for people, projects, documents, systems, and custom types
- **Rich Metadata**: Store arbitrary JSON metadata on both nodes and edges
- **Graph Queries**: Efficiently query node neighborhoods with configurable depth
- **Interactive Visualization**: Force-directed graph visualization with zoom, pan, and navigation
- **RESTful API**: Clean API for integration with other tools and systems
- **TypeScript**: Full type safety across backend and frontend

## Architecture

### Tech Stack

**Backend:**
- **Runtime**: Node.js with TypeScript
- **Framework**: Fastify (high-performance web framework)
- **Database**: PostgreSQL with adjacency list model
- **API**: RESTful JSON API with CORS support

**Frontend:**
- **Framework**: Next.js 14 with React 18
- **Styling**: Tailwind CSS
- **Visualization**: react-force-graph-2d for interactive graph rendering
- **State**: SWR for data fetching and caching

### Data Model

#### Nodes
Represent entities in your organization:

```typescript
interface Node {
  id: UUID;
  type: 'person' | 'project' | 'doc' | 'system' | 'other';
  name: string;
  meta_json: Record<string, any>;
  created_at: timestamp;
  updated_at: timestamp;
}
```

#### Edges
Represent relationships between nodes:

```typescript
interface Edge {
  id: UUID;
  from_id: UUID;
  to_id: UUID;
  relation_type: string;  // e.g., 'works_on', 'authored', 'depends_on'
  meta_json: Record<string, any>;
  created_at: timestamp;
}
```

### Database Schema

The system uses PostgreSQL with an adjacency list model for graph storage:

- **nodes table**: Stores all graph nodes with indexed type and name columns
- **edges table**: Stores relationships with foreign keys to nodes, indexed on from_id, to_id, and relation_type
- **Constraints**: Prevents self-loops and enforces referential integrity
- **Triggers**: Automatically updates the updated_at timestamp

Graph traversal is handled efficiently using PostgreSQL's recursive CTEs (Common Table Expressions) for breadth-first search.

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Docker and Docker Compose (for PostgreSQL)
- Git

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd org-knowledge-graph-hub
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   # Backend
   cp backend/.env.example backend/.env

   # Frontend (optional - defaults are fine for local dev)
   echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > frontend/.env.local
   ```

4. **Start PostgreSQL**:
   ```bash
   npm run db:up
   ```

5. **Run database migrations**:
   ```bash
   npm run dev:backend
   # In another terminal:
   cd backend
   npm run migrate
   ```

6. **Seed the database** (optional but recommended):
   ```bash
   npm run seed
   ```

7. **Start the development servers**:
   ```bash
   npm run dev
   ```

   This will start:
   - Backend API on http://localhost:3001
   - Frontend UI on http://localhost:3000

### Quick Start with Sample Data

After seeding, you'll have:
- 5 people (Alice, Bob, Carol, David, Emma)
- 3 projects (Knowledge Graph Platform, API Gateway Refactor, Mobile App v2)
- 4 documents (ADRs, specs, design docs)
- 3 systems (PostgreSQL, GraphQL API, React Native App)
- 20+ relationships between them

Visit http://localhost:3000 to explore the graph!

## API Reference

### Nodes

#### Create a Node
```http
POST /nodes
Content-Type: application/json

{
  "type": "person",
  "name": "John Doe",
  "meta_json": {
    "role": "Software Engineer",
    "email": "john@company.com"
  }
}
```

#### Get a Node
```http
GET /nodes/:id
```

#### List Nodes
```http
GET /nodes?type=person&limit=50&offset=0
```

#### Search Nodes
```http
GET /nodes/search?q=alice&type=person
```

#### Update a Node
```http
PATCH /nodes/:id
Content-Type: application/json

{
  "name": "John Smith",
  "meta_json": { "role": "Senior Engineer" }
}
```

#### Delete a Node
```http
DELETE /nodes/:id
```

### Edges

#### Create an Edge
```http
POST /edges
Content-Type: application/json

{
  "from_id": "uuid-1",
  "to_id": "uuid-2",
  "relation_type": "works_on",
  "meta_json": { "since": "2024-01-01" }
}
```

#### Get Edges
```http
GET /edges?node_id=uuid&relation_type=works_on
```

#### Delete an Edge
```http
DELETE /edges/:id
```

### Graph Queries

#### Get Node Neighborhood
```http
GET /graph?id=uuid&depth=2
```

Returns the center node plus all nodes within N hops and the edges between them.

#### Get Graph Statistics
```http
GET /graph/stats
```

Returns counts of nodes and edges by type.

## Use Cases

### 1. Decision Log Integration

Track which people authored which architectural decision records (ADRs) and which projects they affect:

```javascript
// Create an ADR document
const adr = await api.createNode({
  type: 'doc',
  name: 'ADR-015: Microservices Architecture',
  meta_json: {
    status: 'accepted',
    date: '2024-01-15',
    url: 'https://docs.company.com/adr/015'
  }
});

// Link author
await api.createEdge({
  from_id: aliceId,
  to_id: adr.id,
  relation_type: 'authored'
});

// Link affected projects
await api.createEdge({
  from_id: adr.id,
  to_id: apiGatewayProjectId,
  relation_type: 'documents'
});
```

### 2. Experiment Review System

Track experiments, their owners, related systems, and outcomes:

```javascript
// Create an experiment node
const experiment = await api.createNode({
  type: 'other',
  name: 'A/B Test: New Checkout Flow',
  meta_json: {
    status: 'running',
    start_date: '2024-02-01',
    hypothesis: 'New flow will increase conversion by 15%',
    metrics: ['conversion_rate', 'cart_abandonment']
  }
});

// Link to owner
await api.createEdge({
  from_id: productManagerId,
  to_id: experiment.id,
  relation_type: 'owns'
});

// Link to affected system
await api.createEdge({
  from_id: experiment.id,
  to_id: checkoutSystemId,
  relation_type: 'tests'
});
```

### 3. Team Topology Mapping

Visualize team structures, project ownership, and cross-team dependencies:

```javascript
// Query all projects a person works on
const { nodes, edges } = await api.getGraph(personId, 1);

// Find all dependencies of a project
const { nodes, edges } = await api.getGraph(projectId, 2);
```

### 4. Documentation Discovery

Find all documentation related to a project or system:

```javascript
// Create documentation links
await api.createEdge({
  from_id: runbookId,
  to_id: systemId,
  relation_type: 'documents'
});

// Query the graph to find all docs for a system
const graph = await api.getGraph(systemId, 1);
const docs = graph.nodes.filter(n => n.type === 'doc');
```

## Development

### Project Structure

```
org-knowledge-graph-hub/
├── backend/                 # Fastify API server
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── db/             # Database connection, migrations, seed
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript types
│   │   └── index.ts        # Entry point
│   └── package.json
├── frontend/               # Next.js application
│   ├── src/
│   │   ├── app/           # Next.js pages and routes
│   │   ├── components/    # React components
│   │   ├── lib/           # Utilities and API client
│   │   └── types/         # TypeScript types
│   └── package.json
├── docker-compose.yml      # PostgreSQL setup
└── package.json           # Workspace root
```

### Running Tests

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Database Management

```bash
# Start database
npm run db:up

# Stop database
npm run db:down

# Run migrations
cd backend && npm run migrate

# Seed data
npm run seed
```

## Deployment

### Backend

The backend can be deployed to any Node.js hosting platform:

1. Set environment variables:
   ```
   DATABASE_URL=postgresql://user:pass@host:5432/dbname
   PORT=3001
   NODE_ENV=production
   ```

2. Build and start:
   ```bash
   cd backend
   npm run build
   npm start
   ```

### Frontend

Deploy to Vercel, Netlify, or any static hosting:

```bash
cd frontend
npm run build
npm start
```

Set `NEXT_PUBLIC_API_URL` to your backend URL.

## Extending the System

### Adding Custom Node Types

1. Update the `NodeType` type in both backend and frontend:
   ```typescript
   export type NodeType = 'person' | 'project' | 'doc' | 'system' | 'team' | 'other';
   ```

2. Update the database constraint:
   ```sql
   ALTER TABLE nodes DROP CONSTRAINT nodes_type_check;
   ALTER TABLE nodes ADD CONSTRAINT nodes_type_check
     CHECK (type IN ('person', 'project', 'doc', 'system', 'team', 'other'));
   ```

3. Add colors and icons in the frontend components.

### Custom Relation Types

Edges support arbitrary relation types. Common examples:
- `works_on`, `manages`, `leads` (people → projects)
- `authored`, `reviewed`, `approved` (people → documents)
- `depends_on`, `integrates_with`, `replaces` (systems)
- `documents`, `references`, `implements` (documents → projects/systems)

### Adding Custom Endpoints

Create new routes in `backend/src/routes/` and register them in `index.ts`:

```typescript
// backend/src/routes/custom.routes.ts
export async function customRoutes(fastify: FastifyInstance) {
  fastify.get('/custom-endpoint', async (request, reply) => {
    // Your logic here
  });
}

// backend/src/index.ts
await fastify.register(customRoutes);
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT

## Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/yourusername/org-knowledge-graph-hub/issues)
- Documentation: See this README and inline code comments

## Roadmap

- [ ] Authentication and authorization
- [ ] GraphQL API support
- [ ] Advanced graph algorithms (shortest path, centrality, community detection)
- [ ] Export to various formats (JSON, CSV, GraphML)
- [ ] Bulk import capabilities
- [ ] Real-time updates with WebSockets
- [ ] Full-text search on metadata
- [ ] Audit log for changes
- [ ] Multiple graph views (timeline, hierarchy, matrix)

## Acknowledgments

- Built with [Fastify](https://fastify.io/)
- Visualized with [react-force-graph](https://github.com/vasturiano/react-force-graph)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
