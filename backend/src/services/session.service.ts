import { prisma } from '../server.js';
import { wppConnect } from './wppconnect.service.js';
import { io } from '../server.js';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';

const redis = new Redis(process.env.REDIS_URL);

export class SessionService {
  static async create(data: { name: string }) {
    const session = await prisma.session.create({
      data: {
        name: data.name,
        token: uuidv4(),
        status: 'disconnected'
      }
    });
    return session;
  }

  static async findAll() {
    return prisma.session.findMany({ orderBy: { createdAt: 'desc' } });
  }

  static async findById(id: string) {
    return prisma.session.findUnique({ where: { id } });
  }

  static async findByName(name: string) {
    return prisma.session.findUnique({ where: { name } });
  }

  static async connect(id: string) {
    const session = await prisma.session.update({
      where: { id },
      data: { status: 'connecting' }
    });

    try {
      const client = await wppConnect.connect(session.name, (data) => {
        io.to(`session:${session.name}`).emit('wa:event', data);
      });

      await redis.set(`wpp:session:${session.name}`, JSON.stringify({
        status: 'connected',
        phone: client.info?.wid?.replace('@c.us', '')
      }));

      await prisma.session.update({
        where: { id },
        data: { status: 'connected' }
      });

      return { status: 'connected', phone: client.info?.wid };
    } catch (error) {
      await prisma.session.update({
        where: { id },
        data: { status: 'disconnected' }
      });
      throw error;
    }
  }

  static async disconnect(id: string) {
    const session = await prisma.session.findUnique({ where: { id } });
    if (!session) throw new Error('Session not found');

    await wppConnect.disconnect(session.name);
    await redis.del(`wpp:session:${session.name}`);

    await prisma.session.update({
      where: { id },
      data: { status: 'disconnected' }
    });

    return { status: 'disconnected' };
  }

  static async delete(id: string) {
    const session = await prisma.session.findUnique({ where: { id } });
    if (session) {
      try {
        await wppConnect.disconnect(session.name);
      } catch {}
      await redis.del(`wpp:session:${session.name}`);
    }
    return prisma.session.delete({ where: { id } });
  }

  static async getQRCode(sessionName: string) {
    return redis.get(`wpp:qrcode:${sessionName}`);
  }
}
