import { Router } from 'express';
import { prisma } from '../server.js';
import { io } from '../server.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// Register webhook
router.post('/webhooks', async (req, res) => {
  const { url, events } = req.body;
  if (!url) throw new AppError(400, 'url is required');

  const webhook = await prisma.webhook.create({
    data: { url, events: events || ['message', 'connection'] }
  });
  res.status(201).json(webhook);
});

router.get('/webhooks', async (_req, res) => {
  const webhooks = await prisma.webhook.findMany({ where: { active: true } });
  res.json(webhooks);
});

router.delete('/webhooks/:id', async (req, res) => {
  await prisma.webhook.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

// Meta Webhook verification
router.get('/meta', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WEBHOOK_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Meta Webhook events
router.post('/meta', async (req, res) => {
  const { entry } = req.body;

  if (entry && entry[0]?.changes) {
    for (const change of entry[0].changes) {
      if (change.value?.messages) {
        const message = change.value.messages[0];
        io.emit('wa:message', { source: 'meta', ...message });
      }
    }
  }

  res.sendStatus(200);
});

export default router;
