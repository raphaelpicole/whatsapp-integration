'use client';

import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

type Session = {
  id: string;
  name: string;
  phone: string | null;
  status: string;
  token: string | null;
  createdAt: string;
};

type Message = {
  id: string;
  sessionId: string;
  contactId: string;
  remote: string;
  fromMe: boolean;
  content: string;
  type: string;
  timestamp: string;
};

type Contact = {
  id: string;
  sessionId: string;
  remote: string;
  name: string | null;
  photo: string | null;
  isGroup: boolean;
};

interface WaStore {
  socket: Socket | null;
  sessions: Session[];
  activeSession: Session | null;
  contacts: Contact[];
  activeContact: Contact | null;
  messages: Message[];
  isConnected: boolean;

  connect: () => void;
  disconnect: () => void;
  setSessions: (sessions: Session[]) => void;
  setActiveSession: (session: Session | null) => void;
  setContacts: (contacts: Contact[]) => void;
  setActiveContact: (contact: Contact | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
}

export const useWaStore = create<WaStore>((set) => ({
  socket: null,
  sessions: [],
  activeSession: null,
  contacts: [],
  activeContact: null,
  messages: [],
  isConnected: false,

  connect: () => {
    const socket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001');

    socket.on('connect', () => set({ isConnected: true }));
    socket.on('disconnect', () => set({ isConnected: false }));

    socket.on('wa:message', (msg: Message) => {
      set((state) => ({ messages: [msg, ...state.messages] }));
    });

    set({ socket });
  },

  disconnect: () => {
    set((state) => {
      state.socket?.disconnect();
      return { socket: null, isConnected: false };
    });
  },

  setSessions: (sessions) => set({ sessions }),
  setActiveSession: (session) => set({ activeSession: session }),
  setContacts: (contacts) => set({ contacts }),
  setActiveContact: (contact) => set({ activeContact: contact }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [message, ...state.messages] })),
}));
