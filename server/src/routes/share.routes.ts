import { Router } from 'express';
import type { Request, Response } from 'express';
import { db } from '../config/database';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  try {
    const { algorithmId, configuration, randomSeed } = req.body;
    const id = `share_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
    const config = db.sharedConfigs.create({
      id,
      algorithm_id: algorithmId,
      configuration: JSON.stringify(configuration),
      random_seed: randomSeed,
      view_count: 0,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
    res.json({ success: true, data: { shareId: id, url: `/share/${id}` } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to create share' });
  }
});

router.get('/:shareId', (req: Request, res: Response) => {
  try {
    const config = db.sharedConfigs.getById(req.params.shareId);
    if (!config) return res.status(404).json({ success: false, error: 'Share not found' });
    db.sharedConfigs.incrementViewCount(req.params.shareId);
    res.json({ success: true, data: config });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch share' });
  }
});

export default router;
