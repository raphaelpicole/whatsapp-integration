import * as wa from '@wppconnect/wa-js';
import { io } from '../server.js';
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

const sessions = new Map<string, wa.Session>();

export const wppConnect = {
  async connect(sessionName: string, onEvent: (data: any) => void) {
    console.log(`[wppconnect] connecting session: ${sessionName}`);

    const tokenSession = await this.getToken(sessionName);

    const client = await wa.create({
      session: sessionName,
      tokenSession: tokenSession,
      onMessage: (msg) => {
        io.to(`session:${sessionName}`).emit('wa:message', msg);
      },
      onAck: (ack) => {
        io.to(`session:${sessionName}`).emit('wa:ack', ack);
      },
      onPresenceChanged: (presence) => {
        io.to(`session:${sessionName}`).emit('wa:presence', presence);
      }
    });

    sessions.set(sessionName, client);

    // Store token
    const token = await client.getSessionToken();
    await this.saveToken(sessionName, token);

    return client;
  },

  async disconnect(sessionName: string) {
    const client = sessions.get(sessionName);
    if (client) {
      await client.logout();
      sessions.delete(sessionName);
    }
    await this.deleteToken(sessionName);
    await redis.del(`wpp:qrcode:${sessionName}`);
  },

  async sendText(sessionName: string, to: string, text: string) {
    const client = sessions.get(sessionName);
    if (!client) throw new Error('Session not connected');
    return client.sendText(to, text);
  },

  async sendMedia(sessionName: string, to: string, media: string, type: string, caption?: string) {
    const client = sessions.get(sessionName);
    if (!client) throw new Error('Session not connected');
    return client.sendMedia(to, media, type, caption);
  },

  async getContacts(sessionName: string) {
    const client = sessions.get(sessionName);
    if (!client) throw new Error('Session not connected');
    return client.getContacts();
  },

  async getChat(sessionName: string, contactId: string) {
    const client = sessions.get(sessionName);
    if (!client) throw new Error('Session not connected');
    return client.getChat(contactId);
  },

  async getMessages(sessionName: string, contactId: string, limit: number = 50) {
    const client = sessions.get(sessionName);
    if (!client) throw new Error('Session not connected');
    return client.getMessages(contactId, { limit });
  },

  async getSessionToken(sessionName: string): Promise<string | null> {
    return redis.get(`wpp:token:${sessionName}`);
  },

  async saveToken(sessionName: string, token: any) {
    await redis.set(`wpp:token:${sessionName}`, JSON.stringify(token));
  },

  async deleteToken(sessionName: string) {
    await redis.del(`wpp:token:${sessionName}`);
  },

  async getSessionStatus(sessionName: string) {
    const client = sessions.get(sessionName);
    return client ? 'connected' : 'disconnected';
  }
};
