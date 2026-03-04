/**
 * MetricsDisplay — live metrics panel for algorithm visualization
 */

import React from 'react';

interface Metric {
  label: string;
  value: string | number;
  color?: string;
  subvalue?: string;
}

interface MetricsDisplayProps {
  metrics: Metric[];
  className?: string;
}

/**
 * Displays algorithm performance metrics in a grid layout
 */
const MetricsDisplay: React.FC<MetricsDisplayProps> = ({ metrics, className = '' }) => {
  return (
    <div className={`grid grid-cols-2 gap-2 ${className}`}>
      {metrics.map((m, i) => (
        <div key={i} className="bg-background/50 rounded-lg p-3 border border-border/50">
          <div
            className="metric-value"
            style={{ color: m.color ?? 'var(--color-accent)' }}
          >
            {m.value}
          </div>
          <div className="metric-label">{m.label}</div>
          {m.subvalue && (
            <div className="text-xs text-text-secondary mt-0.5">{m.subvalue}</div>
          )}
        </div>
      ))}
    </div>
  );
};

export default MetricsDisplay;
