import { Node, Edge, GraphData, NodeType } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_URL) {
    this.baseUrl = baseUrl;
  }

  private async fetch<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Nodes
  async getNodes(type?: NodeType): Promise<Node[]> {
    const query = type ? `?type=${type}` : '';
    return this.fetch<Node[]>(`/nodes${query}`);
  }

  async getNode(id: string): Promise<Node> {
    return this.fetch<Node>(`/nodes/${id}`);
  }

  async createNode(data: { type: NodeType; name: string; meta_json?: Record<string, any> }): Promise<Node> {
    return this.fetch<Node>('/nodes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateNode(id: string, data: { name?: string; meta_json?: Record<string, any> }): Promise<Node> {
    return this.fetch<Node>(`/nodes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteNode(id: string): Promise<void> {
    await this.fetch<void>(`/nodes/${id}`, {
      method: 'DELETE',
    });
  }

  async searchNodes(query: string, type?: NodeType): Promise<Node[]> {
    const typeParam = type ? `&type=${type}` : '';
    return this.fetch<Node[]>(`/nodes/search?q=${encodeURIComponent(query)}${typeParam}`);
  }

  // Edges
  async getEdges(nodeId?: string): Promise<Edge[]> {
    const query = nodeId ? `?node_id=${nodeId}` : '';
    return this.fetch<Edge[]>(`/edges${query}`);
  }

  async createEdge(data: {
    from_id: string;
    to_id: string;
    relation_type: string;
    meta_json?: Record<string, any>;
  }): Promise<Edge> {
    return this.fetch<Edge>('/edges', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteEdge(id: string): Promise<void> {
    await this.fetch<void>(`/edges/${id}`, {
      method: 'DELETE',
    });
  }

  // Graph
  async getGraph(id: string, depth: number = 2): Promise<GraphData> {
    return this.fetch<GraphData>(`/graph?id=${id}&depth=${depth}`);
  }

  async getGraphStats(): Promise<any> {
    return this.fetch<any>('/graph/stats');
  }
}

export const api = new ApiClient();
