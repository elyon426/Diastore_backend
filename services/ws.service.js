// /src/services/ws.service.js
import WebSocket, { WebSocketServer } from 'ws';
import { sql } from '../db.js'; // your postgres client

class WebSocketService {
  constructor(server) {
    this.wss = new WebSocketServer({ server }); // Attach WS to HTTP server
    this.handleConnection = this.handleConnection.bind(this);
    this.wss.on('connection', this.handleConnection);
  }

  /**
   * Handle a new WebSocket client
   */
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

  /**
   * Handle incoming event from frontend
   */
  async handleEvent(ws, event) {
    const {
      event_type,       // e.g., "view", "hover", "click", "purchase"
      entity_type,      // e.g., "PRODUCT"
      entityId,         // maps to entity_id
      user_clerk_id,    // Clerk user ID from frontend
      value,
      metadata
    } = event;

    if (!event_type || !entity_type || !entityId) {
      return ws.send(JSON.stringify({ error: 'MISSING_REQUIRED_FIELDS' }));
    }

    try {
      // Step 1: Get internal user_id from user_clerk_id
      let userId = null;
      if (user_clerk_id) {
        const result = await sql`SELECT id FROM users WHERE clerk_user_id = ${user_clerk_id}`;
        if (result.length > 0) userId = result[0].id;
      }

      // Step 2: Prepare event
      const dbEvent = {
        user_id: userId,        // internal user_id or null for anonymous
        entity_type,
        entity_id: entityId,
        event_type,
        value: value ?? 1,
        metadata: metadata || {}
      };

      // Step 3: UPSERT into user_interactions
      await sql`
        INSERT INTO user_interactions
          (user_id, entity_type, entity_id, event_type, value, metadata)
        VALUES
          (${dbEvent.user_id}, ${dbEvent.entity_type}, ${dbEvent.entity_id},
           ${dbEvent.event_type}, ${dbEvent.value}, ${dbEvent.metadata})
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

  /**
   * Optional: broadcast a message to all connected clients
   */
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

