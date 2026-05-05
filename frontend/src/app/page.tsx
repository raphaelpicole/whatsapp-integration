'use client';

import { useEffect, useState } from 'react';
import { useWaStore } from '@/stores/wa.store';
import { api } from '@/lib/api';
import { Session, Contact } from '@/types';
import { Plus, Phone, MessageSquare, Users, Settings, Wifi, WifiOff } from 'lucide-react';

export default function Dashboard() {
  const { sessions, setSessions, activeSession, setActiveSession, contacts, setContacts, isConnected, connect } = useWaStore();
  const [activeTab, setActiveTab] = useState<'sessions' | 'contacts' | 'settings'>('sessions');

  useEffect(() => {
    connect();
    loadSessions();
  }, []);

  async function loadSessions() {
    try {
      const data = await api.getSessions();
      setSessions(data);
    } catch (e) {
      console.error('Failed to load sessions', e);
    }
  }

  async function handleCreateSession(name: string) {
    await api.createSession({ name });
    loadSessions();
  }

  async function handleConnect(session: Session) {
    await api.connectSession(session.id);
    loadSessions();
  }

  async function handleDisconnect(session: Session) {
    await api.disconnectSession(session.id);
    loadSessions();
  }

  async function handleDelete(session: Session) {
    await api.deleteSession(session.id);
    loadSessions();
  }

  async function handleSelectSession(session: Session) {
    setActiveSession(session);
    try {
      const data = await api.getContacts(session.id);
      setContacts(data);
    } catch (e) {
      console.error('Failed to load contacts', e);
    }
  }

  async function handleSyncContacts(sessionId: string) {
    await api.syncContacts(sessionId);
    loadSessions();
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-20 bg-[#1F2C34] flex flex-col items-center py-4 gap-4">
        <div className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center">
          <Phone className="w-5 h-5 text-white" />
        </div>

        <button
          onClick={() => setActiveTab('sessions')}
          className={`w-12 h-12 rounded-full flex items-center justify-center ${activeTab === 'sessions' ? 'bg-[#25D366]' : 'bg-[#2F3F48]'}`}
        >
          <Plus className="w-5 h-5" />
        </button>

        <button
          onClick={() => setActiveTab('contacts')}
          className={`w-12 h-12 rounded-full flex items-center justify-center ${activeTab === 'contacts' ? 'bg-[#25D366]' : 'bg-[#2F3F48]'}`}
        >
          <Users className="w-5 h-5" />
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`w-12 h-12 rounded-full flex items-center justify-center ${activeTab === 'settings' ? 'bg-[#25D366]' : 'bg-[#2F3F48]'}`}
        >
          <Settings className="w-5 h-5" />
        </button>

        <div className="mt-auto">
          {isConnected ? (
            <Wifi className="w-5 h-5 text-[#25D366]" />
          ) : (
            <WifiOff className="w-5 h-5 text-red-500" />
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 bg-[#1F2C34] border-b border-[#2F3F48] flex items-center px-6">
          <h1 className="text-lg font-semibold">
            {activeTab === 'sessions' && 'Sessoes WhatsApp'}
            {activeTab === 'contacts' && 'Contactos'}
            {activeTab === 'settings' && 'Configuracoes'}
          </h1>
        </header>

        {/* Content */}
        <div className="flex-1 p-6 overflow-auto">
          {activeTab === 'sessions' && (
            <SessionsTab
              sessions={sessions}
              activeSession={activeSession}
              onCreate={handleCreateSession}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              onDelete={handleDelete}
              onSelect={handleSelectSession}
            />
          )}
          {activeTab === 'contacts' && (
            <ContactsTab contacts={contacts} activeSession={activeSession} onSync={handleSyncContacts} />
          )}
          {activeTab === 'settings' && (
            <SettingsTab />
          )}
        </div>
      </main>
    </div>
  );
}

function SessionsTab({ sessions, activeSession, onCreate, onConnect, onDisconnect, onDelete, onSelect }: any) {
  const [newName, setNewName] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newName.trim()) {
      onCreate(newName.trim());
      setNewName('');
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nome da sessao..."
          className="flex-1 bg-[#2F3F48] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#25D366]"
        />
        <button type="submit" className="bg-[#25D366] text-white px-6 py-2 rounded-lg font-medium">
          Criar Sessao
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sessions.map((session: any) => (
          <div
            key={session.id}
            className={`bg-[#1F2C34] rounded-xl p-4 border-2 ${activeSession?.id === session.id ? 'border-[#25D366]' : 'border-transparent'}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-white">{session.name}</h3>
                <p className="text-sm text-gray-400">{session.phone || 'Nao conectado'}</p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${session.status === 'connected' ? 'bg-[#25D366] text-white' : 'bg-[#2F3F48] text-gray-400'}`}>
                {session.status}
              </span>
            </div>

            <div className="mt-4 flex gap-2">
              {session.status !== 'connected' ? (
                <button onClick={() => onConnect(session)} className="flex-1 bg-[#25D366] text-white py-2 rounded-lg text-sm font-medium">
                  Conectar
                </button>
              ) : (
                <button onClick={() => onDisconnect(session)} className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm font-medium">
                  Desconectar
                </button>
              )}
              <button onClick={() => onSelect(session)} className="flex-1 bg-[#2F3F48] text-white py-2 rounded-lg text-sm font-medium">
                Selecionar
              </button>
              <button onClick={() => onDelete(session)} className="bg-red-500/20 text-red-400 px-3 py-2 rounded-lg text-sm">
                X
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactsTab({ contacts, activeSession, onSync }: any) {
  if (!activeSession) {
    return <p className="text-gray-400">Selecione uma sessao para ver os contactos.</p>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-gray-400">{contacts.length} contactos</p>
        <button onClick={() => onSync(activeSession.id)} className="bg-[#25D366] text-white px-4 py-2 rounded-lg text-sm font-medium">
          Sincronizar com WhatsApp
        </button>
      </div>

      <div className="space-y-2">
        {contacts.map((contact: any) => (
          <div key={contact.id} className="bg-[#1F2C34] rounded-lg p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#2F3F48] flex items-center justify-center">
              {contact.photo ? (
                <img src={contact.photo} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                <MessageSquare className="w-5 h-5 text-gray-400" />
              )}
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-white">{contact.name || contact.remote}</h4>
              <p className="text-sm text-gray-400">{contact.remote}</p>
            </div>
            <span className={`px-2 py-1 rounded text-xs ${contact.isGroup ? 'bg-purple-500/20 text-purple-400' : 'bg-[#2F3F48] text-gray-400'}`}>
              {contact.isGroup ? 'Grupo' : 'Contacto'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsTab() {
  return (
    <div className="space-y-6">
      <div className="bg-[#1F2C34] rounded-xl p-6">
        <h3 className="font-semibold mb-4">Configuracoes do Servidor</h3>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">URL da API</label>
            <input type="text" defaultValue={process.env.NEXT_PUBLIC_API_URL} className="w-full bg-[#2F3F48] rounded-lg px-4 py-2 text-white" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">URL WebSocket</label>
            <input type="text" defaultValue={process.env.NEXT_PUBLIC_WS_URL} className="w-full bg-[#2F3F48] rounded-lg px-4 py-2 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
