import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.SESSION_SECRET || "arcane-arc-secret-key";

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

interface WebSocketMessage {
  type: string;
  payload?: any;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Set<AuthenticatedWebSocket>> = new Map();

  initialize(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });

    this.wss.on('connection', (ws: AuthenticatedWebSocket, req) => {
      const url = new URL(req.url || '', `http://${req.headers.host}`);
      const token = url.searchParams.get('token');

      if (!token) {
        ws.close(1008, 'Authentication required');
        return;
      }

      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
        ws.userId = decoded.id;
        ws.isAlive = true;

        if (!this.clients.has(decoded.id)) {
          this.clients.set(decoded.id, new Set());
        }
        this.clients.get(decoded.id)!.add(ws);

        console.log(`WebSocket client connected: ${decoded.id}`);

        ws.on('pong', () => {
          ws.isAlive = true;
        });

        ws.on('message', (message: string) => {
          try {
            const data: WebSocketMessage = JSON.parse(message.toString());
            this.handleMessage(ws, data);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        });

        ws.on('close', () => {
          if (ws.userId) {
            const userClients = this.clients.get(ws.userId);
            if (userClients) {
              userClients.delete(ws);
              if (userClients.size === 0) {
                this.clients.delete(ws.userId);
              }
            }
            console.log(`WebSocket client disconnected: ${ws.userId}`);
          }
        });

        ws.send(JSON.stringify({ type: 'connected', payload: { message: 'Connected to real-time updates' } }));
      } catch (error) {
        ws.close(1008, 'Invalid token');
      }
    });

    const interval = setInterval(() => {
      if (this.wss) {
        this.wss.clients.forEach((ws: WebSocket) => {
          const authWs = ws as AuthenticatedWebSocket;
          if (authWs.isAlive === false) {
            return authWs.terminate();
          }
          authWs.isAlive = false;
          authWs.ping();
        });
      }
    }, 30000);

    this.wss.on('close', () => {
      clearInterval(interval);
    });

    console.log('WebSocket server initialized');
  }

  private handleMessage(ws: AuthenticatedWebSocket, message: WebSocketMessage) {
    switch (message.type) {
      case 'ping':
        ws.send(JSON.stringify({ type: 'pong' }));
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  broadcastToUser(userId: string, event: string, payload: any) {
    const userClients = this.clients.get(userId);
    if (userClients) {
      const message = JSON.stringify({ type: event, payload });
      userClients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });
    }
  }

  broadcastToAll(event: string, payload: any) {
    if (this.wss) {
      const message = JSON.stringify({ type: event, payload });
      this.wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });
    }
  }

  broadcastToMultipleUsers(userIds: string[], event: string, payload: any) {
    const message = JSON.stringify({ type: event, payload });
    userIds.forEach((userId) => {
      const userClients = this.clients.get(userId);
      if (userClients) {
        userClients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(message);
          }
        });
      }
    });
  }
}

export const wsManager = new WebSocketManager();
