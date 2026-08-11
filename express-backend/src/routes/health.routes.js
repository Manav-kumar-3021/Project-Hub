import { Router } from 'express';
import { sendSuccess } from '../utils/response.js';

const router = Router();

router.get('/', (req, res) => {
  return sendSuccess(res, 'Service is healthy.', {
    service: 'express',
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
