import { prisma } from '../server.js';
import { wppConnect } from './wppconnect.service.js';

export class MessageService {
  static async send(data: {
    sessionId: string;
    to: string;
    content: string;
    type?: string;
  }) {
    const session = await prisma.session.findUnique({ where: { id: data.sessionId } });
    if (!session) throw new Error('Session not found');

    const sent = await wppConnect.sendText(session.name, data.to, data.content);

    // Save to DB
    let contact = await prisma.contact.findUnique({
      where: { sessionId_remote: { sessionId: data.sessionId, remote: data.to } }
    });

    if (!contact) {
      contact = await prisma.contact.create({
        data: { sessionId: data.sessionId, remote: data.to }
      });
    }

    const message = await prisma.message.create({
      data: {
        sessionId: data.sessionId,
        contactId: contact.id,
        remote: data.to,
        fromMe: true,
        content: data.content,
        type: data.type || 'chat',
        metadata: sent
      }
    });

    return message;
  }

  static async sendMedia(data: {
    sessionId: string;
    to: string;
    mediaUrl: string;
    type: string;
    caption?: string;
  }) {
    const session = await prisma.session.findUnique({ where: { id: data.sessionId } });
    if (!session) throw new Error('Session not found');

    const sent = await wppConnect.sendMedia(
      session.name,
      data.to,
      data.mediaUrl,
      data.type,
      data.caption
    );

    return sent;
  }

  static async findBySession(sessionId: string, limit = 50, offset = 0) {
    return prisma.message.findMany({
      where: { sessionId },
      include: { contact: true },
      orderBy: { timestamp: 'desc' },
      take: limit,
      skip: offset
    });
  }

  static async findByContact(sessionId: string, contactId: string, limit = 50) {
    return prisma.message.findMany({
      where: { sessionId, contactId },
      orderBy: { timestamp: 'desc' },
      take: limit
    });
  }
}
