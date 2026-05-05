# WhatsApp Integration

Multi-session WhatsApp management API + Dashboard.

## Stack

- **Backend:** Node.js + Express + TypeScript + Prisma + PostgreSQL + Redis
- **Frontend:** Next.js 15 + TailwindCSS + Zustand + Socket.io Client
- **WhatsApp:** @wppconnect/wa-js

## Quick Start

### 1. Start infrastructure

```bash
cd docker
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Frontend: http://localhost:3000
API: http://localhost:3001

## API Endpoints

### Sessions
- `GET /api/sessions` - List all sessions
- `POST /api/sessions` - Create session
- `GET /api/sessions/:id` - Get session
- `POST /api/sessions/:id/connect` - Connect session
- `POST /api/sessions/:id/disconnect` - Disconnect session
- `DELETE /api/sessions/:id` - Delete session

### Messages
- `GET /api/messages?sessionId=X` - List messages
- `POST /api/messages` - Send message
- `POST /api/messages/media` - Send media

### Contacts
- `GET /api/contacts?sessionId=X` - List contacts
- `POST /api/contacts/:id/sync` - Sync from WhatsApp

## WebSocket Events

- `wa:event` - General WhatsApp events
- `wa:message` - New messages
- `wa:ack` - Message acknowledgments
- `wa:presence` - Presence updates

Join a session room: `socket.emit('join:session', sessionName)`
