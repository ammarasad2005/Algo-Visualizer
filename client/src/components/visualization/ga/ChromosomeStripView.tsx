/**
 * ChromosomeStripView — visualizes a population as horizontal chromosome strips
 * Sorted by fitness, genes colored by value
 */

import React, { useRef, useEffect } from 'react';
import type { Individual, GeneHighlight } from '../../../types/algorithm.types';

interface ChromosomeStripViewProps {
  population: Individual[];
  highlightedGenes?: GeneHighlight[];
  maxDisplay?: number;
  className?: string;
}

const GENE_COLOR_0 = '#06d6a0';
const GENE_COLOR_1 = '#f72585';
const ELITE_COLOR = '#ffd60a';
const SELECTED_COLOR = '#4361ee';

/**
 * Renders population as sorted chromosome strips on canvas
 */
const ChromosomeStripView: React.FC<ChromosomeStripViewProps> = ({
  population,
  highlightedGenes = [],
  maxDisplay = 50,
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

    const sorted = [...population].sort((a, b) => b.fitness - a.fitness).slice(0, maxDisplay);
    const rows = sorted.length;
    const cols = sorted[0]?.genes.length ?? 1;
    const cellW = w / cols;
    const cellH = h / rows;

    const highlightMap = new Map(highlightedGenes.map(h => [h.geneIndex, h]));

    ctx.clearRect(0, 0, w, h);

    for (let r = 0; r < rows; r++) {
      const ind = sorted[r];
      const isElite = r === 0;
      for (let c = 0; c < cols; c++) {
        const gene = ind.genes[c];
        const hl = highlightMap.get(c);
        let color: string;
        if (hl) {
          color = hl.color ?? (hl.type === 'mutated' ? '#ff006e' : '#4361ee');
        } else if (isElite) {
          color = gene > 0.5 ? ELITE_COLOR : `${ELITE_COLOR}40`;
        } else {
          // Interpolate between 0-color and 1-color
          const t = Math.max(0, Math.min(1, gene));
          const r0 = 6, g0 = 214, b0 = 160; // gene0 color
          const r1 = 247, g1 = 37, b1 = 133; // gene1 color
          const ri = Math.round(r0 + (r1 - r0) * t);
          const gi = Math.round(g0 + (g1 - g0) * t);
          const bi = Math.round(b0 + (b1 - b0) * t);
          color = `rgb(${ri},${gi},${bi})`;
        }
        ctx.fillStyle = color;
        ctx.fillRect(c * cellW + 0.5, r * cellH + 0.5, cellW - 1, cellH - 1);
      }

      // Fitness bar on left
      const fitnessBarW = 3;
      ctx.fillStyle = isElite ? ELITE_COLOR : '#4cc9f0';
      ctx.fillRect(0, r * cellH + 0.5, fitnessBarW, cellH - 1);
    }
  }, [population, highlightedGenes, maxDisplay]);

  if (!population.length) {
    return (
      <div className={`flex items-center justify-center text-text-secondary text-sm ${className}`}>
        No population data
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ minHeight: 200 }}
        aria-label="Chromosome strip visualization"
      />
      <div className="absolute bottom-1 right-2 text-xs text-text-secondary">
        Top {Math.min(population.length, maxDisplay)} individuals
      </div>
    </div>
  );
};

export default React.memo(ChromosomeStripView);
