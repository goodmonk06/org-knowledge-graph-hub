import { logger } from './logger';

export interface MetricLabels {
  [key: string]: string | number;
}

export interface IMetricsAdapter {
  recordCounter(name: string, value: number, labels?: MetricLabels): void;
  recordGauge(name: string, value: number, labels?: MetricLabels): void;
  recordHistogram(name: string, value: number, labels?: MetricLabels): void;
}

/**
 * In-memory metrics adapter for development.
 * In production, replace with Prometheus, Datadog, or similar.
 */
class InMemoryMetricsAdapter implements IMetricsAdapter {
  private counters: Map<string, number> = new Map();
  private gauges: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  recordCounter(name: string, value: number = 1, labels?: MetricLabels): void {
    const key = this.buildKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);
    logger.debug({ name, value, labels }, 'Counter recorded');
  }

  recordGauge(name: string, value: number, labels?: MetricLabels): void {
    const key = this.buildKey(name, labels);
    this.gauges.set(key, value);
    logger.debug({ name, value, labels }, 'Gauge recorded');
  }

  recordHistogram(name: string, value: number, labels?: MetricLabels): void {
    const key = this.buildKey(name, labels);
    const values = this.histograms.get(key) || [];
    values.push(value);
    this.histograms.set(key, values);
    logger.debug({ name, value, labels }, 'Histogram recorded');
  }

  private buildKey(name: string, labels?: MetricLabels): string {
    if (!labels) return name;
    const labelStr = Object.entries(labels)
      .map(([k, v]) => `${k}=${v}`)
      .join(',');
    return `${name}{${labelStr}}`;
  }

  getMetrics() {
    return {
      counters: Object.fromEntries(this.counters),
      gauges: Object.fromEntries(this.gauges),
      histograms: Object.fromEntries(
        Array.from(this.histograms.entries()).map(([key, values]) => [
          key,
          {
            count: values.length,
            sum: values.reduce((a, b) => a + b, 0),
            avg: values.reduce((a, b) => a + b, 0) / values.length,
            min: Math.min(...values),
            max: Math.max(...values),
          },
        ])
      ),
    };
  }

  reset() {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();
  }
}

// Singleton instance
let metricsAdapter: IMetricsAdapter = new InMemoryMetricsAdapter();

export function setMetricsAdapter(adapter: IMetricsAdapter) {
  metricsAdapter = adapter;
}

export function recordCounter(name: string, value: number = 1, labels?: MetricLabels) {
  metricsAdapter.recordCounter(name, value, labels);
}

export function recordGauge(name: string, value: number, labels?: MetricLabels) {
  metricsAdapter.recordGauge(name, value, labels);
}

export function recordHistogram(name: string, value: number, labels?: MetricLabels) {
  metricsAdapter.recordHistogram(name, value, labels);
}

export function getMetrics() {
  if (metricsAdapter instanceof InMemoryMetricsAdapter) {
    return metricsAdapter.getMetrics();
  }
  return null;
}
