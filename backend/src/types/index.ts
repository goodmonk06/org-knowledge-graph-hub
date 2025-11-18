export type NodeType = 'person' | 'project' | 'doc' | 'system' | 'other';

export interface Node {
  id: string;
  type: NodeType;
  name: string;
  meta_json: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

export interface Edge {
  id: string;
  from_id: string;
  to_id: string;
  relation_type: string;
  meta_json: Record<string, any>;
  created_at: Date;
}

export interface CreateNodeInput {
  type: NodeType;
  name: string;
  meta_json?: Record<string, any>;
}

export interface UpdateNodeInput {
  name?: string;
  meta_json?: Record<string, any>;
}

export interface CreateEdgeInput {
  from_id: string;
  to_id: string;
  relation_type: string;
  meta_json?: Record<string, any>;
}

export interface GraphNode extends Node {
  edges?: GraphEdge[];
}

export interface GraphEdge extends Edge {
  from_node?: Node;
  to_node?: Node;
}

export interface GraphQueryParams {
  id: string;
  type?: NodeType;
  depth?: number;
}

export interface GraphQueryResult {
  center_node: Node;
  nodes: Node[];
  edges: Edge[];
  depth: number;
}

// Phase 3: Extended types

export interface Tag {
  id: string;
  name: string;
  color: string;
  description?: string;
  created_at: Date;
}

export interface CreateTagInput {
  name: string;
  color?: string;
  description?: string;
}

export interface Activity {
  id: string;
  entity_type: 'node' | 'edge' | 'tag' | 'comment';
  entity_id: string;
  action: 'created' | 'updated' | 'deleted' | 'tagged' | 'untagged' | 'commented';
  actor_id?: string;
  actor_name?: string;
  changes?: Record<string, any>;
  metadata?: Record<string, any>;
  created_at: Date;
}

export interface CreateActivityInput {
  entity_type: Activity['entity_type'];
  entity_id: string;
  action: Activity['action'];
  actor_id?: string;
  actor_name?: string;
  changes?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface Comment {
  id: string;
  node_id: string;
  parent_id?: string;
  author_id?: string;
  author_name: string;
  content: string;
  created_at: Date;
  updated_at: Date;
  replies?: Comment[];
}

export interface CreateCommentInput {
  node_id: string;
  parent_id?: string;
  author_id?: string;
  author_name: string;
  content: string;
}

export interface UpdateCommentInput {
  content: string;
}

export interface Bookmark {
  id: string;
  node_id: string;
  user_id?: string;
  user_name?: string;
  notes?: string;
  created_at: Date;
}

export interface CreateBookmarkInput {
  node_id: string;
  user_id?: string;
  user_name?: string;
  notes?: string;
}

export interface NodeWithTags extends Node {
  tags?: Tag[];
}

export interface SearchResult {
  nodes: Node[];
  total: number;
  query: string;
  facets?: {
    types: Record<NodeType, number>;
    tags: Record<string, number>;
  };
}
