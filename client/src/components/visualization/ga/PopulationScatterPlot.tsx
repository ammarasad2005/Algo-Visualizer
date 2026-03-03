/**
 * PopulationScatterPlot — renders population as dots on a 2D scatter plot
 * using the first two genes as x,y coordinates
 */

import React, { useRef, useEffect } from 'react';
import type { Individual } from '../../../types/algorithm.types';

interface PopulationScatterPlotProps {
  population: Individual[];
  className?: string;
}

/**
 * Canvas-rendered scatter plot of population distribution
 */
const PopulationScatterPlot: React.FC<PopulationScatterPlotProps> = ({
  population,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !population.length) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth || 400;
    const h = canvas.offsetHeight || 300;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, w, h);

    // Draw grid
    ctx.strokeStyle = '#2d2d5e30';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo((i / 10) * w, 0);
      ctx.lineTo((i / 10) * w, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, (i / 10) * h);
      ctx.lineTo(w, (i / 10) * h);
      ctx.stroke();
    }

    // Find fitness range for color mapping
    const fitnesses = population.map(i => i.fitness);
    const minF = Math.min(...fitnesses);
    const maxF = Math.max(...fitnesses);
    const range = maxF - minF || 1;

    const sorted = [...population].sort((a, b) => a.fitness - b.fitness);

    for (const ind of sorted) {
      const x = (ind.genes[0] ?? 0.5) * w;
      const y = (1 - (ind.genes[1] ?? 0.5)) * h;
      const t = (ind.fitness - minF) / range;

      // Color: low=red, high=green
      const r = Math.round(255 * (1 - t));
      const g = Math.round(200 * t);
      const b = Math.round(100 * t);
      const radius = 3 + t * 4;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},0.8)`;
      ctx.fill();

      // Outline for best individual
      if (ind.fitness === maxF) {
        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }, [population]);

  if (!population.length) {
    return (
      <div className={`flex items-center justify-center text-text-secondary text-sm ${className}`}>
        No population data
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full ${className}`}
      style={{ minHeight: 200 }}
      aria-label="Population scatter plot"
    />
  );
};

export default React.memo(PopulationScatterPlot);
