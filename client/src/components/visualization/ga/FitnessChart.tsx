/**
 * FitnessChart — real-time line chart of GA best/average fitness over generations
 */

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface FitnessChartProps {
  fitnessHistory: number[];
  diversityHistory?: number[];
  className?: string;
}

/**
 * Recharts line chart for GA fitness over generations
 */
const FitnessChart: React.FC<FitnessChartProps> = ({
  fitnessHistory,
  diversityHistory,
  className = '',
}) => {
  const data = fitnessHistory.map((fitness, i) => ({
    gen: i + 1,
    fitness: Number(fitness.toFixed(4)),
    diversity: diversityHistory?.[i] !== undefined ? Number(diversityHistory[i].toFixed(4)) : undefined,
  }));

  if (data.length === 0) {
    return (
      <div className={`flex items-center justify-center text-text-secondary text-sm ${className}`}>
        Start the algorithm to see fitness history
      </div>
    );
  }

  return (
    <div className={`${className}`} style={{ height: 180 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2d2d5e" />
          <XAxis
            dataKey="gen"
            tick={{ fontSize: 10, fill: '#8888aa' }}
            tickLine={{ stroke: '#2d2d5e' }}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#8888aa' }}
            tickLine={{ stroke: '#2d2d5e' }}
            axisLine={{ stroke: '#2d2d5e' }}
          />
          <Tooltip
            contentStyle={{
              background: '#1a1a2e',
              border: '1px solid #2d2d5e',
              borderRadius: 8,
              fontSize: 11,
              color: '#e0e0ff',
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="fitness"
            stroke="#4cc9f0"
            strokeWidth={2}
            dot={false}
            name="Best Fitness"
          />
          {diversityHistory && (
            <Line
              type="monotone"
              dataKey="diversity"
              stroke="#f72585"
              strokeWidth={1.5}
              dot={false}
              name="Diversity"
              strokeDasharray="4 2"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default React.memo(FitnessChart);
