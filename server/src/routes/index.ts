import { Router } from 'express';
import healthRouter from './health.routes';
import presetsRouter from './presets.routes';
import algorithmsRouter from './algorithms.routes';
import shareRouter from './share.routes';

const router = Router();

router.use('/health', healthRouter);
router.use('/presets', presetsRouter);
router.use('/algorithms', algorithmsRouter);
router.use('/share', shareRouter);

export default router;
