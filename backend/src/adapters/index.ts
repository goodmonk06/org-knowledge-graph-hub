/**
 * Adapter interfaces for extensibility
 * These allow the knowledge graph to integrate with external systems
 */

import { Node, Edge } from '../types';

// Notification Adapter
export interface INotificationAdapter {
  /**
   * Send a notification to a user or channel
   */
  notify(params: {
    recipient: string;
    subject: string;
    message: string;
    metadata?: Record<string, any>;
  }): Promise<void>;

  /**
   * Send bulk notifications
   */
  notifyBatch(
    notifications: Array<{
      recipient: string;
      subject: string;
      message: string;
    }>
  ): Promise<void>;
}

// Search Adapter
export interface ISearchAdapter {
  /**
   * Index a node for search
   */
  indexNode(node: Node): Promise<void>;

  /**
   * Remove a node from search index
   */
  removeNode(nodeId: string): Promise<void>;

  /**
   * Search for nodes
   */
  search(query: string, filters?: Record<string, any>): Promise<{
    nodes: Node[];
    total: number;
    facets?: Record<string, Record<string, number>>;
  }>;

  /**
   * Rebuild entire search index
   */
  reindex(nodes: Node[]): Promise<void>;
}

// Storage Adapter (for future file attachments)
export interface IStorageAdapter {
  /**
   * Upload a file
   */
  upload(params: {
    key: string;
    content: Buffer;
    contentType: string;
    metadata?: Record<string, any>;
  }): Promise<{ url: string; key: string }>;

  /**
   * Download a file
   */
  download(key: string): Promise<{ content: Buffer; contentType: string }>;

  /**
   * Delete a file
   */
  delete(key: string): Promise<void>;

  /**
   * Get a signed URL for temporary access
   */
  getSignedUrl(key: string, expiresIn?: number): Promise<string>;
}

// Auth Adapter (for future auth integration)
export interface IAuthAdapter {
  /**
   * Verify a token and return user info
   */
  verifyToken(token: string): Promise<{
    userId: string;
    username: string;
    email?: string;
    roles?: string[];
  } | null>;

  /**
   * Check if a user has permission for an action
   */
  hasPermission(userId: string, resource: string, action: string): Promise<boolean>;
}

// Analytics Adapter
export interface IAnalyticsAdapter {
  /**
   * Track an event
   */
  track(params: {
    event: string;
    userId?: string;
    properties?: Record<string, any>;
  }): Promise<void>;

  /**
   * Track a page view
   */
  pageView(params: { path: string; userId?: string }): Promise<void>;
}

// Default implementations (no-op)

export class ConsoleNotificationAdapter implements INotificationAdapter {
  async notify(params: {
    recipient: string;
    subject: string;
    message: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    console.log(`[Notification] To: ${params.recipient}`);
    console.log(`[Notification] Subject: ${params.subject}`);
    console.log(`[Notification] Message: ${params.message}`);
  }

  async notifyBatch(
    notifications: Array<{
      recipient: string;
      subject: string;
      message: string;
    }>
  ): Promise<void> {
    for (const notification of notifications) {
      await this.notify(notification);
    }
  }
}

export class PostgresSearchAdapter implements ISearchAdapter {
  async indexNode(node: Node): Promise<void> {
    // Using the built-in PostgreSQL full-text search
    // The search_vector column is updated automatically via trigger
  }

  async removeNode(nodeId: string): Promise<void> {
    // Handled automatically by CASCADE delete
  }

  async search(
    query: string,
    filters?: Record<string, any>
  ): Promise<{
    nodes: Node[];
    total: number;
    facets?: Record<string, Record<string, number>>;
  }> {
    // This would be implemented in the search service
    return { nodes: [], total: 0 };
  }

  async reindex(nodes: Node[]): Promise<void> {
    // Reindexing happens automatically via triggers
  }
}

export class InMemoryStorageAdapter implements IStorageAdapter {
  private storage = new Map<string, { content: Buffer; contentType: string }>();

  async upload(params: {
    key: string;
    content: Buffer;
    contentType: string;
  }): Promise<{ url: string; key: string }> {
    this.storage.set(params.key, {
      content: params.content,
      contentType: params.contentType,
    });

    return {
      url: `memory://${params.key}`,
      key: params.key,
    };
  }

  async download(key: string): Promise<{ content: Buffer; contentType: string }> {
    const file = this.storage.get(key);
    if (!file) {
      throw new Error(`File not found: ${key}`);
    }
    return file;
  }

  async delete(key: string): Promise<void> {
    this.storage.delete(key);
  }

  async getSignedUrl(key: string, _expiresIn?: number): Promise<string> {
    return `memory://${key}`;
  }
}

export class NoOpAuthAdapter implements IAuthAdapter {
  async verifyToken(_token: string): Promise<{
    userId: string;
    username: string;
    email?: string;
    roles?: string[];
  } | null> {
    // No-op: return a default user
    return {
      userId: 'system',
      username: 'system',
      email: 'system@localhost',
      roles: ['admin'],
    };
  }

  async hasPermission(_userId: string, _resource: string, _action: string): Promise<boolean> {
    // No-op: allow all
    return true;
  }
}

export class ConsoleAnalyticsAdapter implements IAnalyticsAdapter {
  async track(params: { event: string; userId?: string; properties?: Record<string, any> }): Promise<void> {
    console.log(`[Analytics] Event: ${params.event}`, params);
  }

  async pageView(params: { path: string; userId?: string }): Promise<void> {
    console.log(`[Analytics] Page View: ${params.path}`, params);
  }
}

// Adapter registry
export class AdapterRegistry {
  private adapters = {
    notification: new ConsoleNotificationAdapter() as INotificationAdapter,
    search: new PostgresSearchAdapter() as ISearchAdapter,
    storage: new InMemoryStorageAdapter() as IStorageAdapter,
    auth: new NoOpAuthAdapter() as IAuthAdapter,
    analytics: new ConsoleAnalyticsAdapter() as IAnalyticsAdapter,
  };

  register<K extends keyof typeof this.adapters>(
    type: K,
    adapter: (typeof this.adapters)[K]
  ): void {
    this.adapters[type] = adapter;
  }

  get<K extends keyof typeof this.adapters>(type: K): (typeof this.adapters)[K] {
    return this.adapters[type];
  }
}

export const adapters = new AdapterRegistry();
