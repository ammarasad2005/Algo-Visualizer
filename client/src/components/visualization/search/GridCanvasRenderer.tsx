/**
 * GridCanvasRenderer — renders the search grid using HTML5 Canvas with HiDPI support
 * All rendering is done on Canvas for 60fps performance.
 */

import React, { useRef, useEffect, useCallback } from 'react';
import type { GridCell, SearchNode } from '../../../types/algorithm.types';

const COLORS = {
  unvisited: '#1a1a2e',
  open: '#4cc9f080',
  closed: '#7209b740',
  current: '#f72585',
  path: '#4ade80',
  start: '#06d6a0',
  goal: '#ffd60a',
  wall: '#374151',
  frontier: '#00b4d880',
  grid: '#2d2d5e30',
  text: '#e0e0ff',
};

interface GridCanvasRendererProps {
  grid: GridCell[][];
  currentNode?: SearchNode | null;
  openSet?: SearchNode[];
  closedSet?: SearchNode[];
  path?: SearchNode[];
  width?: number;
  height?: number;
  className?: string;
  showValues?: boolean;
}

/**
 * High-performance canvas renderer for search grid visualization.
 * Supports HiDPI displays and renders up to 100x100 grids at 60fps.
 */
const GridCanvasRenderer: React.FC<GridCanvasRendererProps> = ({
  grid,
  currentNode,
  openSet = [],
  closedSet = [],
  path = [],
  width,
  height,
  className = '',
  showValues = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !grid.length) return;

    const dpr = window.devicePixelRatio || 1;
    const containerW = width ?? container.clientWidth;
    const containerH = height ?? container.clientHeight;

    canvas.width = containerW * dpr;
    canvas.height = containerH * dpr;
    canvas.style.width = `${containerW}px`;
    canvas.style.height = `${containerH}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const rows = grid.length;
    const cols = grid[0]?.length ?? 0;
    if (!rows || !cols) return;

    const cellW = containerW / cols;
    const cellH = containerH / rows;

    // Build lookup sets for performance
    const openIds = new Set(openSet.map(n => `${n.row},${n.col}`));
    const closedIds = new Set(closedSet.map(n => `${n.row},${n.col}`));
    const pathIds = new Set(path.map(n => `${n.row},${n.col}`));
    const currentId = currentNode ? `${currentNode.row},${currentNode.col}` : null;

    // Clear
    ctx.fillStyle = '#0f0f23';
    ctx.fillRect(0, 0, containerW, containerH);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        const id = `${r},${c}`;
        const x = c * cellW;
        const y = r * cellH;

        // Determine fill color
        let fillColor = COLORS.unvisited;
        if (cell.isWall) {
          fillColor = COLORS.wall;
        } else if (cell.isStart) {
          fillColor = COLORS.start;
        } else if (cell.isGoal) {
          fillColor = COLORS.goal;
        } else if (id === currentId) {
          fillColor = COLORS.current;
        } else if (pathIds.has(id)) {
          fillColor = COLORS.path;
        } else if (closedIds.has(id)) {
          fillColor = COLORS.closed;
        } else if (openIds.has(id)) {
          fillColor = COLORS.open;
        } else if (cell.weight > 1) {
          // Weight tiers
          const tier = Math.min(cell.weight / 3, 1);
          fillColor = `rgba(252, 163, 17, ${0.2 + tier * 0.6})`;
        }

        ctx.fillStyle = fillColor;
        ctx.fillRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);

        // Draw grid lines
        ctx.strokeStyle = COLORS.grid;
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x, y, cellW, cellH);

        // Show f/g/h values on larger cells
        if (showValues && cellW > 20 && cellH > 20 && !cell.isWall && cell.g !== Infinity) {
          ctx.fillStyle = COLORS.text;
          ctx.font = `${Math.min(cellW / 5, 8)}px monospace`;
          ctx.textAlign = 'center';
          if (cell.g !== Infinity) {
            ctx.fillText(`g:${cell.g.toFixed(0)}`, x + cellW / 2, y + cellH * 0.4);
          }
          if (cell.h !== 0) {
            ctx.fillText(`h:${cell.h.toFixed(0)}`, x + cellW / 2, y + cellH * 0.7);
          }
        }
      }
    }

    // Draw start/goal labels on large cells
    if (cellW > 15) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[r][c];
          if (cell.isStart || cell.isGoal) {
            const x = c * cellW;
            const y = r * cellH;
            ctx.font = `bold ${Math.min(cellW * 0.5, 14)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#0f0f23';
            ctx.fillText(cell.isStart ? 'S' : 'G', x + cellW / 2, y + cellH / 2);
          }
        }
      }
    }
  }, [grid, currentNode, openSet, closedSet, path, width, height, showValues]);

  useEffect(() => {
    render();
  }, [render]);

  useEffect(() => {
    const observer = new ResizeObserver(render);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [render]);

  return (
    <div ref={containerRef} className={`w-full h-full ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};

export default React.memo(GridCanvasRenderer);
