import { prisma } from '../server.js';
import { wppConnect } from './wppconnect.service.js';

export class ContactService {
  static async findBySession(sessionId: string) {
    return prisma.contact.findMany({
      where: { sessionId },
      orderBy: { updatedAt: 'desc' }
    });
  }

  static async syncFromWA(sessionId: string) {
    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!session) throw new Error('Session not found');

    const contacts = await wppConnect.getContacts(session.name);

    for (const contact of contacts) {
      await prisma.contact.upsert({
        where: {
          sessionId_remote: { sessionId, remote: contact.id }
        },
        create: {
          sessionId,
          remote: contact.id,
          name: contact.name || contact.pushname || contact.id,
          photo: contact.profilePicThumbObj?.ez || null,
          isGroup: contact.isGroup || false
        },
        update: {
          name: contact.name || contact.pushname || contact.id,
          photo: contact.profilePicThumbObj?.ez || null
        }
      });
    }

    return { synced: contacts.length };
  }

  static async findById(id: string) {
    return prisma.contact.findUnique({
      where: { id },
      include: { messages: { take: 20, orderBy: { timestamp: 'desc' } } }
    });
  }
}
