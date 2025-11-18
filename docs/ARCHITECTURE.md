# Architecture

## Overview

The Organization Knowledge Graph Hub is built as a **layered monolithic application** with clear separation between presentation, application, domain, and infrastructure layers. It uses a **graph-based data model** stored in PostgreSQL with an **adjacency list** pattern, enabling efficient traversal while maintaining ACID guarantees.

## System Architecture

```
┌─────────────────────────────────────────────┐
│         Frontend (Next.js/React)            │
│  - Graph Visualization                      │
│  - Node Detail Pages                        │
│  - Search Interface                         │
└────────────────┬────────────────────────────┘
                 │ HTTP/JSON
                 ▼
┌─────────────────────────────────────────────┐
│      Backend API (Fastify/TypeScript)       │
│  ┌───────────────────────────────────────┐  │
│  │  Routes (HTTP Handlers)               │  │
│  └───────────┬──────────────────────────┘  │
│              │                               │
│  ┌───────────▼──────────────────────────┐  │
│  │  Services (Business Logic)            │  │
│  │  - NodeService                        │  │
│  │  - EdgeService                        │  │
│  │  - GraphService                       │  │
│  │  - TagService                         │  │
│  │  - ActivityService                    │  │
│  │  - CommentService                     │  │
│  └───────────┬──────────────────────────┘  │
│              │                               │
│  ┌───────────▼──────────────────────────┐  │
│  │  Infrastructure                       │  │
│  │  - DB Pool (pg)                       │  │
│  │  - Event Bus                          │  │
│  │  - Adapters (Notification, Search)   │  │
│  └───────────────────────────────────────┘  │
└────────────────┬────────────────────────────┘
                 │ SQL
                 ▼
┌─────────────────────────────────────────────┐
│        PostgreSQL Database                  │
│  - Nodes, Edges (Core Graph)                │
│  - Tags, Activities, Comments (Extensions)  │
│  - Full-Text Search Indexes                 │
└─────────────────────────────────────────────┘
```

## Data Model

### Core Entities

**Nodes** - Vertices in the graph
- `id`: UUID (primary key)
- `type`: Enum (person, project, doc, system, other)
- `name`: String (indexed)
- `meta_json`: JSONB (flexible metadata)
- `search_vector`: tsvector (full-text search)
- `created_at`, `updated_at`: Timestamps

**Edges** - Directed relationships
- `id`: UUID (primary key)
- `from_id`, `to_id`: UUID (foreign keys to nodes)
- `relation_type`: String (works_on, authored, depends_on, etc.)
- `meta_json`: JSONB (relationship metadata)
- `created_at`: Timestamp

**Indexes:**
- `idx_nodes_type`, `idx_nodes_name` - Fast node lookups
- `idx_edges_from_id`, `idx_edges_to_id` - Graph traversal
- `idx_nodes_search_vector` (GIN) - Full-text search

### Extended Entities (Phase 3)

**Tags** - Categorization system
- Many-to-many with nodes via `node_tags`
- Color-coded for visual distinction
- Tracks usage statistics

**Activities** - Audit log
- Records all entity changes
- Tracks actor (who), action (what), entity (where)
- Stores diffs for updates
- Indexed by entity, actor, and timestamp

**Comments** - Threaded discussions
- Belongs to a node
- Self-referential for threading (parent_id)
- Tracks author and timestamps

**Bookmarks** - User favorites
- Links users to nodes
- Optional notes
- Unique per user-node pair

## Graph Traversal

### BFS Algorithm with Recursive CTEs

The core graph query uses **breadth-first search** implemented via PostgreSQL's recursive Common Table Expressions (CTEs):

```sql
WITH RECURSIVE graph_traverse AS (
  -- Base: start node
  SELECT n.*, 0 as depth, ARRAY[n.id] as path
  FROM nodes n
  WHERE n.id = $1

  UNION ALL

  -- Recursive: expand neighbors
  SELECT n.*, gt.depth + 1, gt.path || n.id
  FROM graph_traverse gt
  JOIN edges e ON (e.from_id = gt.id OR e.to_id = gt.id)
  JOIN nodes n ON (CASE WHEN e.from_id = gt.id THEN e.to_id ELSE e.from_id END = n.id)
  WHERE gt.depth < $2
    AND NOT (n.id = ANY(gt.path))  -- Prevent cycles
)
SELECT DISTINCT ON (id) * FROM graph_traverse
ORDER BY id, depth;
```

**Advantages:**
- Single query execution (no N+1 problem)
- Cycle prevention via path tracking
- Configurable depth limiting
- Efficient for small-to-medium neighborhoods (depth ≤ 5)

**Limitations:**
- Performance degrades with high-degree nodes
- Not optimal for graph-wide algorithms (PageRank, etc.)
- Future: Consider specialized graph database for analytics

## Layered Architecture

### 1. Routes Layer (`src/routes/`)

**Responsibilities:**
- HTTP request/response handling
- Input validation with Zod schemas
- Error transformation
- Metrics recording

**Example:**
```typescript
fastify.post('/nodes', async (request, reply) => {
  const input = createNodeSchema.parse(request.body);  // Validation
  const node = await nodeService.createNode(input);     // Business logic
  recordCounter('nodes.created', 1);                    // Metrics
  reply.code(201).send(node);                           // Response
});
```

### 2. Services Layer (`src/services/`)

**Responsibilities:**
- Business logic
- Data access and manipulation
- Cross-entity operations
- Activity logging
- Event emission

**Patterns:**
- Service classes with singleton exports
- Async/await for all operations
- Transaction management for complex operations
- Dependency injection via imports

### 3. Infrastructure Layer (`src/lib/`, `src/adapters/`)

**Components:**
- **Database Pool**: Connection pooling with pg
- **Logger**: Structured logging with Pino
- **Metrics**: Pluggable metrics collection
- **Events**: Domain event bus
- **Adapters**: External system integrations

**Adapter Pattern:**
Interface-based design allowing runtime swapping:
```typescript
interface INotificationAdapter {
  notify(params: NotificationParams): Promise<void>;
}

// Default: Console
// Production: SendGrid, Twilio, Slack, etc.
```

## Event System

### Domain Events

Events published for all entity changes:
- `node.created`, `node.updated`, `node.deleted`
- `edge.created`, `edge.deleted`
- `tag.created`, `node.tagged`, `node.untagged`
- `comment.created`, `comment.updated`

### Event Flow

```
Service Action → Event Emitted → Handlers Execute
     ↓                                ↓
Activity Logged                  Notifications
                                 External Sync
                                 Analytics
```

**Benefits:**
- Decoupled components
- Easy to add new reactions
- Audit trail via activity logging
- Integration points for external systems

## Full-Text Search

### Implementation

PostgreSQL's built-in full-text search with tsvector:

1. **Indexing**: Automatic via trigger
   ```sql
   CREATE TRIGGER nodes_search_vector_update_trigger
     BEFORE INSERT OR UPDATE ON nodes
     EXECUTE FUNCTION nodes_search_vector_update();
   ```

2. **Weighting**: Name (weight A) > Metadata (weight B)

3. **Query**: tsquery with ranking
   ```sql
   SELECT * FROM nodes
   WHERE search_vector @@ to_tsquery('english', $1)
   ORDER BY ts_rank(search_vector, to_tsquery('english', $1)) DESC;
   ```

### Future Enhancements

- Elasticsearch adapter for advanced features
- Faceted search
- Fuzzy matching
- Autocomplete

## Scaling Considerations

### Current Architecture (Up to ~100K nodes)

- Single PostgreSQL instance
- Connection pooling
- Indexed queries
- Reasonable for most organizations

### Future Scaling

**Horizontal:**
- Read replicas for queries
- Write-primary / Read-replica pattern
- Redis for caching hot paths

**Vertical:**
- Larger PostgreSQL instance
- More aggressive indexing
- Materialized views for expensive queries

**Alternative Databases:**
- Neo4j for graph-heavy workloads
- Dgraph for distributed graph queries
- Keep PostgreSQL for transactional data

## Security Model

### Current State (Phase 3)

- **No authentication** - Placeholder adapter
- **No authorization** - All operations allowed
- **Input validation** - Zod schemas prevent injection
- **SQL injection protection** - Parameterized queries only

### Future Authentication

When integrating with auth system:

```typescript
// Replace NoOpAuthAdapter
class JWTAuthAdapter implements IAuthAdapter {
  async verifyToken(token: string) {
    const payload = jwt.verify(token, secret);
    return { userId: payload.sub, ... };
  }

  async hasPermission(userId, resource, action) {
    return checkUserRole(userId, resource, action);
  }
}
```

Add middleware:
```typescript
fastify.addHook('preHandler', async (request) => {
  const token = request.headers.authorization;
  request.user = await adapters.get('auth').verifyToken(token);
});
```

## Observability

### Logging

- Structured JSON logs
- Request ID correlation
- Error stack traces (dev only)
- Configurable log levels

### Metrics

Current metrics tracked:
- Request counts by endpoint
- Operation latencies
- Entity counts by type
- Error rates

### Future Enhancements

- Distributed tracing (OpenTelemetry)
- APM integration (Datadog, New Relic)
- Real-time dashboards
- Alerting on anomalies

## Development Workflow

### Local Development

```bash
# Start database
npm run db:up

# Run migrations
npm run db:setup

# Start dev servers
npm run dev
```

### Testing

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

### Deployment

```bash
# Build Docker images
npm run docker:build

# Deploy stack
npm run docker:up
```

## Design Decisions

### Why PostgreSQL over Neo4j?

**Pros:**
- Familiar to most teams
- ACID guarantees
- Mature ecosystem
- Cost-effective
- Good enough for most graph queries

**Cons:**
- Not optimal for deep graph algorithms
- Performance degrades with high fan-out

**Decision**: Start with PostgreSQL, migrate to specialized graph DB if needed.

### Why Fastify over Express?

- 2-3x faster
- Schema-based validation
- Better TypeScript support
- Modern plugin system

### Why Monolith over Microservices?

- Simpler deployment
- Easier development
- No distributed system complexity
- Can split later if needed (event system prepares for this)

### Why No ORM?

- Direct SQL for graph queries
- Better performance
- No impedance mismatch
- TypeScript provides type safety

## Extension Points

### Adding New Node Types

1. Update `NodeType` enum in `types/index.ts`
2. Update DB constraint in migration
3. Add to frontend color mapping
4. No code changes needed in services!

### Adding New Relationship Types

- Just use them! `relation_type` is a free-form string
- Consider adding validation if needed

### Adding New Adapters

```typescript
class SlackNotificationAdapter implements INotificationAdapter {
  async notify(params) {
    await slackClient.postMessage({ channel, text: params.message });
  }
}

// Register
adapters.register('notification', new SlackNotificationAdapter());
```

### Adding Event Handlers

```typescript
eventBus.on('node.created', async (event) => {
  // React to node creation
  await doSomething(event.payload);
});
```

## Future Architecture

### Phase 4+: Advanced Features

- **GraphQL API**: Alternative to REST
- **Real-time Subscriptions**: WebSockets for live updates
- **Advanced Analytics**: PageRank, community detection
- **ML Integration**: Embedding-based search, recommendations
- **Multi-tenancy**: Separate graphs per organization
- **Versioning**: Time-travel queries, full history

### Potential Microservices Split

If scaling requires:

```
API Gateway
├── Graph Service (nodes, edges, queries)
├── Search Service (Elasticsearch)
├── Activity Service (audit log)
├── Notification Service (alerts)
└── Analytics Service (ML, recommendations)
```

Communication via:
- Event bus (RabbitMQ/Kafka)
- Service mesh (Istio)
- gRPC for internal calls
