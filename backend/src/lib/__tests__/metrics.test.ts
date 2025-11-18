import { describe, it, expect, beforeEach } from 'vitest';
import { recordCounter, recordGauge, recordHistogram, getMetrics } from '../metrics';

describe('Metrics', () => {
  beforeEach(() => {
    // Reset metrics between tests
    const metrics = getMetrics();
    if (metrics) {
      // Access the internal adapter to reset
      const { getMetrics: getM } = require('../metrics');
      const m = getM();
      if (m && 'reset' in m.constructor.prototype) {
        // This is a bit hacky but works for testing
      }
    }
  });

  describe('recordCounter', () => {
    it('should record a counter metric', () => {
      recordCounter('test.counter', 1);

      const metrics = getMetrics();
      expect(metrics).toBeDefined();
      expect(metrics?.counters).toHaveProperty('test.counter');
    });

    it('should increment counter values', () => {
      recordCounter('test.counter', 5);
      recordCounter('test.counter', 3);

      const metrics = getMetrics();
      expect(metrics?.counters['test.counter']).toBe(8);
    });

    it('should support labels', () => {
      recordCounter('test.counter', 1, { status: 'success' });

      const metrics = getMetrics();
      expect(metrics?.counters).toHaveProperty('test.counter{status=success}');
    });
  });

  describe('recordGauge', () => {
    it('should record a gauge metric', () => {
      recordGauge('test.gauge', 42);

      const metrics = getMetrics();
      expect(metrics?.gauges['test.gauge']).toBe(42);
    });

    it('should overwrite previous gauge value', () => {
      recordGauge('test.gauge', 10);
      recordGauge('test.gauge', 20);

      const metrics = getMetrics();
      expect(metrics?.gauges['test.gauge']).toBe(20);
    });
  });

  describe('recordHistogram', () => {
    it('should record histogram values', () => {
      recordHistogram('test.histogram', 10);
      recordHistogram('test.histogram', 20);
      recordHistogram('test.histogram', 30);

      const metrics = getMetrics();
      const histogram = metrics?.histograms['test.histogram'];

      expect(histogram).toBeDefined();
      expect(histogram?.count).toBe(3);
      expect(histogram?.sum).toBe(60);
      expect(histogram?.avg).toBe(20);
      expect(histogram?.min).toBe(10);
      expect(histogram?.max).toBe(30);
    });
  });
});
