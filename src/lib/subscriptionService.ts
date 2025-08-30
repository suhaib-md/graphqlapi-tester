import type { SubscriptionMessage } from '@/types';

export class SubscriptionService {
  private ws: WebSocket | null = null;
  private subscriptionId = 0;
  private messageHandlers: Map<string, (data: any) => void> = new Map();
  private connectionPromise: Promise<void> | null = null;

  async connect(
    endpoint: string,
    headers: Record<string, string> = {}
  ): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    // Convert HTTP endpoint to WebSocket
    const wsEndpoint = endpoint
      .replace(/^http:\/\//, 'ws://')
      .replace(/^https:\/\//, 'wss://');

    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(wsEndpoint, 'graphql-ws');

        this.ws.onopen = () => {
          // Send connection init with headers
          this.sendMessage({
            type: 'connection_init',
            payload: headers,
          });
        };

        this.ws.onmessage = (event) => {
          try {
            const message: SubscriptionMessage = JSON.parse(event.data);
            this.handleMessage(message, resolve, reject);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          reject(new Error('WebSocket connection failed'));
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket closed:', event.code, event.reason);
          this.ws = null;
          this.connectionPromise = null;
        };

      } catch (error) {
        reject(error);
      }
    });

    return this.connectionPromise;
  }

  private handleMessage(
    message: SubscriptionMessage,
    resolve: (value: void) => void,
    reject: (reason?: any) => void
  ): void {
    switch (message.type) {
      case 'connection_ack':
        resolve();
        break;

      case 'connection_error':
        reject(new Error('Connection initialization failed'));
        break;

      case 'data':
        const handler = this.messageHandlers.get(message.id);
        if (handler && message.payload) {
          handler(message.payload);
        }
        break;

      case 'error':
        console.error('Subscription error:', message.payload);
        const errorHandler = this.messageHandlers.get(message.id);
        if (errorHandler) {
          errorHandler({ errors: message.payload });
        }
        break;

      case 'complete':
        this.messageHandlers.delete(message.id);
        break;

      default:
        console.log('Unknown message type:', message.type);
    }
  }

  async subscribe(
    query: string,
    variables: Record<string, any> = {},
    operationName?: string
  ): Promise<{
    id: string;
    unsubscribe: () => void;
    onData: (callback: (data: any) => void) => void;
  }> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    const id = `sub_${++this.subscriptionId}`;

    const unsubscribe = () => {
      this.sendMessage({
        id,
        type: 'stop',
      });
      this.messageHandlers.delete(id);
    };

    const onData = (callback: (data: any) => void) => {
      this.messageHandlers.set(id, callback);
    };

    // Send subscription start message
    this.sendMessage({
      id,
      type: 'start',
      payload: {
        query,
        variables,
        operationName,
      },
    });

    return { id, unsubscribe, onData };
  }

  private sendMessage(message: Partial<SubscriptionMessage>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.messageHandlers.clear();
    this.connectionPromise = null;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  getConnectionState(): 'connecting' | 'open' | 'closing' | 'closed' {
    if (!this.ws) return 'closed';
    
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'open';
      case WebSocket.CLOSING:
        return 'closing';
      case WebSocket.CLOSED:
      default:
        return 'closed';
    }
  }
}

export const subscriptionService = new SubscriptionService();