import { Router } from 'express';
import { SessionService } from '../services/session.service.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', async (_req, res) => {
  const sessions = await SessionService.findAll();
  res.json(sessions);
});

router.get('/:id', async (req, res) => {
  const session = await SessionService.findById(req.params.id);
  if (!session) throw new AppError(404, 'Session not found');
  res.json(session);
});

router.post('/', async (req, res) => {
  const session = await SessionService.create(req.body);
  res.status(201).json(session);
});

router.post('/:id/connect', async (req, res) => {
  const result = await SessionService.connect(req.params.id);
  res.json(result);
});

router.post('/:id/disconnect', async (req, res) => {
  const result = await SessionService.disconnect(req.params.id);
  res.json(result);
});

router.delete('/:id', async (req, res) => {
  await SessionService.delete(req.params.id);
  res.status(204).send();
});

router.get('/:id/qrcode', async (req, res) => {
  const session = await SessionService.findById(req.params.id);
  if (!session) throw new AppError(404, 'Session not found');
  const qr = await SessionService.getQRCode(session.name);
  res.json({ qrcode: qr });
});

export default router;
