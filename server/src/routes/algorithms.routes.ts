import { Router } from 'express';
import type { Request, Response } from 'express';

const router = Router();

/**
 * POST /api/algorithms/ga/run — Run GA algorithm server-side
 * POST /api/algorithms/search/run — Run search algorithm server-side
 * POST /api/maze/generate — Generate a maze
 */

router.post('/ga/run', (req: Request, res: Response) => {
  // For now, return a simple acknowledgment
  // Full server-side computation would use the GA engine
  res.json({
    success: true,
    message: 'GA computation runs client-side via Web Workers for best performance',
    config: req.body,
  });
});

router.post('/search/run', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Search computation runs client-side via Web Workers for best performance',
    config: req.body,
  });
});

router.post('/maze/generate', (req: Request, res: Response) => {
  const { width = 20, height = 15, algorithm = 'recursive-backtracking' } = req.body;
  // Simple random maze generator
  const walls: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (r === 0 || r === height - 1 || c === 0 || c === width - 1) {
        walls.push({ row: r, col: c });
      } else if (Math.random() < 0.25) {
        walls.push({ row: r, col: c });
      }
    }
  }
  res.json({ success: true, data: { walls, width, height } });
});

export default router;
