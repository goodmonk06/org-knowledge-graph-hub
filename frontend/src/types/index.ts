export type NodeType = 'person' | 'project' | 'doc' | 'system' | 'other';

export interface Node {
  id: string;
  type: NodeType;
  name: string;
  meta_json: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Edge {
  id: string;
  from_id: string;
  to_id: string;
  relation_type: string;
  meta_json: Record<string, any>;
  created_at: string;
}

export interface GraphData {
  center_node: Node;
  nodes: Node[];
  edges: Edge[];
  depth: number;
}

export interface GraphNode {
  id: string;
  name: string;
  type: NodeType;
  meta?: Record<string, any>;
}

export interface GraphLink {
  source: string;
  target: string;
  label: string;
}
