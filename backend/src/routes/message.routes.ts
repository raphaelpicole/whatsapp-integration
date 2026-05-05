import { Router } from 'express';
import { MessageService } from '../services/message.service.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', async (req, res) => {
  const { sessionId, limit = 50, offset = 0 } = req.query;
  if (!sessionId) throw new AppError(400, 'sessionId is required');

  const messages = await MessageService.findBySession(
    sessionId as string,
    Number(limit),
    Number(offset)
  );
  res.json(messages);
});

router.get('/contact/:contactId', async (req, res) => {
  const { sessionId, limit = 50 } = req.query;
  if (!sessionId) throw new AppError(400, 'sessionId is required');

  const messages = await MessageService.findByContact(
    sessionId as string,
    req.params.contactId,
    Number(limit)
  );
  res.json(messages);
});

router.post('/', async (req, res) => {
  const message = await MessageService.send(req.body);
  res.status(201).json(message);
});

router.post('/media', async (req, res) => {
  const result = await MessageService.sendMedia(req.body);
  res.status(201).json(result);
});

export default router;
