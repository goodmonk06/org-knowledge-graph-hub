import { logger } from './logger';

// Domain events
export type DomainEventType =
  | 'node.created'
  | 'node.updated'
  | 'node.deleted'
  | 'edge.created'
  | 'edge.deleted'
  | 'tag.created'
  | 'tag.deleted'
  | 'node.tagged'
  | 'node.untagged'
  | 'comment.created'
  | 'comment.updated'
  | 'comment.deleted';

export interface DomainEvent<T = any> {
  type: DomainEventType;
  payload: T;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export type EventHandler<T = any> = (event: DomainEvent<T>) => void | Promise<void>;

class EventBus {
  private handlers: Map<DomainEventType, Set<EventHandler>> = new Map();

  /**
   * Subscribe to a specific event type
   */
  on(eventType: DomainEventType, handler: EventHandler): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }

    this.handlers.get(eventType)!.add(handler);

    // Return unsubscribe function
    return () => {
      this.handlers.get(eventType)?.delete(handler);
    };
  }

  /**
   * Subscribe to all events
   */
  onAny(handler: EventHandler): () => void {
    const unsubscribers: Array<() => void> = [];

    // Subscribe to all existing event types
    for (const eventType of this.handlers.keys()) {
      unsubscribers.push(this.on(eventType, handler));
    }

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }

  /**
   * Emit an event to all subscribers
   */
  async emit<T = any>(type: DomainEventType, payload: T, metadata?: Record<string, any>) {
    const event: DomainEvent<T> = {
      type,
      payload,
      timestamp: new Date(),
      metadata,
    };

    logger.debug({ event }, 'Emitting domain event');

    const handlers = this.handlers.get(type);
    if (!handlers || handlers.size === 0) {
      return;
    }

    const promises: Promise<void>[] = [];

    for (const handler of handlers) {
      try {
        const result = handler(event);
        if (result instanceof Promise) {
          promises.push(result);
        }
      } catch (error) {
        logger.error(error, `Error in event handler for ${type}`);
      }
    }

    // Wait for all async handlers
    if (promises.length > 0) {
      await Promise.allSettled(promises);
    }
  }

  /**
   * Remove all handlers for an event type
   */
  clear(eventType?: DomainEventType) {
    if (eventType) {
      this.handlers.delete(eventType);
    } else {
      this.handlers.clear();
    }
  }

  /**
   * Get count of handlers for an event type
   */
  listenerCount(eventType: DomainEventType): number {
    return this.handlers.get(eventType)?.size || 0;
  }
}

// Singleton instance
export const eventBus = new EventBus();

// Convenience functions
export function onNodeCreated(handler: EventHandler) {
  return eventBus.on('node.created', handler);
}

export function onNodeUpdated(handler: EventHandler) {
  return eventBus.on('node.updated', handler);
}

export function onNodeDeleted(handler: EventHandler) {
  return eventBus.on('node.deleted', handler);
}

export function onEdgeCreated(handler: EventHandler) {
  return eventBus.on('edge.created', handler);
}

export function onCommentCreated(handler: EventHandler) {
  return eventBus.on('comment.created', handler);
}
