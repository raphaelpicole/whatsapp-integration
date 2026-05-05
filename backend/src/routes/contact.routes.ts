import { Router } from 'express';
import { ContactService } from '../services/contact.service.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', async (req, res) => {
  const { sessionId } = req.query;
  if (!sessionId) throw new AppError(400, 'sessionId is required');

  const contacts = await ContactService.findBySession(sessionId as string);
  res.json(contacts);
});

router.get('/:id', async (req, res) => {
  const contact = await ContactService.findById(req.params.id);
  if (!contact) throw new AppError(404, 'Contact not found');
  res.json(contact);
});

router.post('/:id/sync', async (req, res) => {
  const result = await ContactService.syncFromWA(req.params.id);
  res.json(result);
});

export default router;
