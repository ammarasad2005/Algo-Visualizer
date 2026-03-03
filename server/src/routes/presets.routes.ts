import { Router } from 'express';
import type { Request, Response } from 'express';
import { db } from '../config/database';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  try {
    const { category, algorithmId } = req.query;
    const presets = db.presets.getAll(
      category ? String(category) : undefined,
      algorithmId ? String(algorithmId) : undefined
    );
    res.json({ success: true, data: presets });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch presets' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const preset = db.presets.getById(req.params.id);
    if (!preset) return res.status(404).json({ success: false, error: 'Preset not found' });
    res.json({ success: true, data: preset });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch preset' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const { name, description, category, algorithmId, configuration } = req.body;
    const id = `preset_${Date.now()}`;
    const preset = db.presets.create({
      id,
      name,
      description,
      category,
      algorithm_id: algorithmId,
      configuration: JSON.stringify(configuration),
      is_built_in: false,
    });
    res.status(201).json({ success: true, data: preset });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to create preset' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const deleted = db.presets.delete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, error: 'Preset not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to delete preset' });
  }
});

export default router;
