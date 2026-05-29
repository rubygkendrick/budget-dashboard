// Conversations routes — save, retrieve, and delete AI chat conversations.
import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../db';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/conversations — create a new conversation
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const conversation = await prisma.conversation.create({
      data: {
        id: uuidv4(),
        userId: req.userId!,
      },
    });
    return res.status(201).json(conversation);
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/conversations — get all conversations
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    return res.json(conversations);
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/conversations/:id — delete a conversation
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.message.deleteMany({
      where: { conversationId: String(req.params.id) },
    });
    await prisma.conversation.deleteMany({
      where: { id: String(req.params.id), userId: req.userId! },
    });
    return res.status(204).send();
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/conversations/:id/messages — add a message to a conversation
router.post('/:id/messages', requireAuth, async (req: AuthRequest, res: Response) => {
  const { role, content } = req.body;
  try {
    const message = await prisma.message.create({
      data: {
        id: uuidv4(),
        conversationId: String(req.params.id),
        role,
        content,
      },
    });
    return res.status(201).json(message);
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
});

export default router;