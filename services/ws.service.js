// /src/services/ws.service.js
import WebSocket, { WebSocketServer } from 'ws';
import { sql } from '../db.js';
import crypto from 'crypto';

class WebSocketService {
  constructor(server) {
    this.wss = new WebSocketServer({ server });
    this.wss.on('connection', this.handleConnection.bind(this));
  }

  handleConnection(ws) {
    console.log('🔌 WS client connected');

    ws.on('message', async (raw) => {
      try {
        const event = JSON.parse(raw);
        await this.handleEvent(ws, event);
      } catch (err) {
        console.error('Invalid message or DB error:', err);
        ws.send(JSON.stringify({ error: 'INVALID_EVENT' }));
      }
    });

    ws.send(JSON.stringify({ type: 'CONNECTED', timestamp: Date.now() }));
  }

  async handleEvent(ws, event) {
    const {
      event_type,
      entity_type,
      entityId,
      user_clerk_id,
      value,
      metadata
    } = event;

    if (!event_type || !entity_type || !entityId) {
      return ws.send(JSON.stringify({ error: 'MISSING_REQUIRED_FIELDS' }));
    }

    try {
      // Step 1: Lookup internal user_id
      let userId = null;
      if (user_clerk_id) {
        const result = await sql`SELECT id FROM users WHERE clerk_user_id = ${user_clerk_id}`;
        if (result.length > 0) userId = result[0].id;
      }

      // Step 2: Insert/Update the event
      await sql`
        INSERT INTO user_interactions
          (id, user_id, entity_id, entity_type, event_type, value, metadata)
        VALUES
          (${crypto.randomUUID()}, ${userId}, ${entityId}, ${entity_type}, ${event_type}, ${value ?? 1}, ${metadata || {}})
        ON CONFLICT (user_id, entity_id, event_type)
        DO UPDATE SET
          value = EXCLUDED.value,
          metadata = EXCLUDED.metadata,
          created_at = NOW()
      `;

      ws.send(JSON.stringify({ type: 'EVENT_RECEIVED', event_type }));
    } catch (err) {
      console.error('Error inserting/updating event in DB:', err);
      ws.send(JSON.stringify({ error: 'DB_INSERT_FAILED' }));
    }
  }

  broadcast(payload) {
    const data = JSON.stringify(payload);
    this.wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }
}

export default WebSocketService;
