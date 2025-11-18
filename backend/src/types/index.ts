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
