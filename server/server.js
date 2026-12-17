require('dotenv').config();
const http = require('http');
const fs = require('fs/promises');
const { existsSync } = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const DB_FILE = path.join(__dirname, 'db.json');

const readPersistedState = async () => {
  try {
    if (existsSync(DB_FILE)) {
      const raw = await fs.readFile(DB_FILE, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Could not read db.json:', err.message);
  }
  return null;
};

const writePersistedState = async (stateObj) => {
  try {
    await fs.writeFile(DB_FILE, JSON.stringify(stateObj, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.warn('Could not write db.json:', err.message);
    return false;
  }
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ruralcare-backend', stateStore: DB_FILE });
});

app.get('/api/state', async (_req, res) => {
  const data = await readPersistedState();
  res.json({ state: data });
});

app.put('/api/state', async (req, res) => {
  const incoming = req.body && typeof req.body === 'object' ? req.body.state ?? req.body : null;
  if (!incoming || typeof incoming !== 'object') {
    return res.status(400).json({ error: 'Valid state object is required.' });
  }
  const saved = await writePersistedState(incoming);
  if (!saved) {
    return res.status(500).json({ error: 'Failed to persist state on server.' });
  }
  return res.json({ saved: true });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const rooms = new Map();

wss.on('connection', (ws) => {
  let roomId = null;
  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.type === 'join' && msg.roomId) {
        roomId = msg.roomId;
        if (!rooms.has(roomId)) rooms.set(roomId, new Set());
        rooms.get(roomId).add(ws);
        rooms.get(roomId).forEach((peer) => {
          if (peer !== ws && peer.readyState === 1) {
            peer.send(JSON.stringify({ type: 'peer-joined', roomId }));
          }
        });
        return;
      }
      if (roomId && rooms.has(roomId)) {
        rooms.get(roomId).forEach((peer) => {
          if (peer !== ws && peer.readyState === 1) peer.send(raw.toString());
        });
      }
    } catch {}
  });
  ws.on('close', () => {
    if (roomId && rooms.has(roomId)) {
      rooms.get(roomId).delete(ws);
      if (rooms.get(roomId).size === 0) rooms.delete(roomId);
    }
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log('RuralCare Backend running on http://localhost:' + PORT);
  console.log('State persistence file:', DB_FILE);
});