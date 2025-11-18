# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2024-11-18

### Added - Phase 3 (Deep Expansion)

**Domain Model Expansion:**
- Tags system with color coding for categorizing nodes
- Activity log (audit trail) tracking all creates, updates, deletes
- Comments system with threaded replies on nodes
- Bookmarks for users to save favorite nodes
- Full-text search using PostgreSQL tsvector
- Many-to-many node-tag relationships

**Services:**
- `TagService` for managing tags and node tagging
- `ActivityService` for audit logging and activity tracking
- `CommentService` for threaded comments

**Event System:**
- Domain event bus for publishing/subscribing to graph changes
- Event types: node.created, node.updated, edge.created, etc.
- Async event handlers with error handling

**Adapter System:**
- `INotificationAdapter` - Send notifications (default: console)
- `ISearchAdapter` - Full-text search (default: Postgres FTS)
- `IStorageAdapter` - File storage (default: in-memory)
- `IAuthAdapter` - Authentication (default: no-op)
- `IAnalyticsAdapter` - Analytics tracking (default: console)
- Adapter registry for swapping implementations

**CLI Tools:**
- `stats` - Show database statistics
- `list-nodes` - List all nodes with optional filtering
- `list-tags` - Show all tags with usage counts
- `recent-activity` - View recent activity log
- `export-json` - Export entire graph as JSON

**Seed Data:**
- Expanded from 15 to 25+ nodes
- Added 8 people, 5 projects, 6 documents, 6 systems
- 10 predefined tags with descriptions
- Sample comments demonstrating threaded discussions
- Realistic metadata for all entities

**Database:**
- New tables: tags, node_tags, activities, comments, bookmarks
- Full-text search indexes on nodes
- Automatic search vector updates via triggers
- Activity logging for all entity changes

### Added - Phase 2 (Foundation & Consistency)

**Validation:**
- Zod schemas for all API inputs
- Type-safe validation with detailed error messages
- Request parameter coercion and defaults
- UUID validation for all IDs

**Error Handling:**
- Centralized error handler for consistent API responses
- Custom error classes: ValidationError, NotFoundError, ConflictError, etc.
- Development vs production error detail levels
- Zod error transformation to user-friendly format

**Logging:**
- Structured logging with Pino
- Pretty printing in development
- Contextual child loggers
- Request/response logging

**Metrics:**
- Pluggable metrics adapter interface
- In-memory metrics collection (counters, gauges, histograms)
- Metrics recorded for all operations
- `/metrics` endpoint in development mode

**Testing:**
- Vitest test framework
- Validation schema tests
- Error class tests
- Metrics tests
- Test coverage reporting with v8

**Docker:**
- Backend Dockerfile with multi-stage build
- Frontend Dockerfile with optimized production build
- Enhanced docker-compose with full stack (postgres + backend + frontend)
- Development docker-compose for local DB only
- Health checks and restart policies

**Scripts:**
- Standardized scripts across backend and root
- `test`, `lint`, `typecheck`, `format` commands
- `db:migrate`, `db:seed`, `db:reset`, `db:setup`
- `docker:build`, `docker:up`, `docker:down`, `docker:logs`

**Configuration:**
- ESLint with TypeScript support
- Prettier for code formatting
- Vitest configuration with coverage
- tsconfig with strict mode

**Developer Experience:**
- Graceful shutdown handlers (SIGINT, SIGTERM)
- Environment variable validation
- Improved error messages
- Better logging in development

### Changed

**API Routes:**
- All routes now use Zod validation
- Throw custom errors instead of manual error responses
- Record metrics for all operations
- Improved type safety

**Services:**
- Activity logging integrated into tag and comment services
- Better error handling
- More descriptive function names

**Configuration:**
- Extracted logger to dedicated module
- Metrics abstraction layer
- Improved config organization

### Documentation

- `docs/PHASE3_OVERVIEW.md` - Comprehensive Phase 3 plan and vision
- `CHANGELOG.md` - This file
- Enhanced README with complete setup instructions
- Inline code documentation
- CLI help command

### Technical Improvements

- End-to-end type safety from DB to API
- Reduced code duplication
- Better separation of concerns
- Cleaner dependency injection patterns
- More maintainable codebase structure

### Migration Guide

**From Phase 1 to Phase 2/3:**

1. Install new dependencies:
   ```bash
   cd backend && npm install
   ```

2. Run Phase 3 migrations:
   ```bash
   npm run db:migrate:phase3
   ```

3. Seed with new data:
   ```bash
   npm run db:seed:phase3
   ```

4. Update environment variables (see `.env.example`)

5. Review adapter configurations if customizing integrations

**Breaking Changes:**
- None - Phase 2/3 is fully backward compatible with Phase 1 APIs
- New tables added but existing APIs unchanged
- Optional features (tags, comments) don't affect existing flows

## [1.0.0] - 2024-11-18

### Added

- Initial implementation of Knowledge Graph Hub
- PostgreSQL database with adjacency list model
- Nodes: people, projects, documents, systems
- Edges: directional relationships
- Graph queries with configurable depth
- RESTful API with Fastify
- Next.js frontend with force-directed visualization
- Basic seed data
- Docker Compose for PostgreSQL
- README with setup instructions

[2.0.0]: https://github.com/yourusername/org-knowledge-graph-hub/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/yourusername/org-knowledge-graph-hub/releases/tag/v1.0.0
