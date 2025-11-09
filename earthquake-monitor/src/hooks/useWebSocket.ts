'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

type WebSocketStatus = 'connecting' | 'open' | 'closing' | 'closed' | 'error';

interface WebSocketHook {
  status: WebSocketStatus;
  connect: () => void;
  disconnect: () => void;
}

const WEBSOCKET_URL = 'ws://localhost:8080';

// The hook now accepts an onMessage callback
export function useWebSocket<T>(onMessage: (message: T) => void): WebSocketHook {
  const [status, setStatus] = useState<WebSocketStatus>('closed');
  const ws = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      return;
    }

    setStatus('connecting');
    ws.current = new WebSocket(WEBSOCKET_URL);

    ws.current.onopen = () => {
      console.log('WebSocket connection established.');
      setStatus('open');
    };

    ws.current.onmessage = (event) => {
      try {
        const messageData = JSON.parse(event.data);
        onMessage(messageData); // Use the callback to pass the message up
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.current.onerror = (event) => {
      console.error('WebSocket error:', event);
      setStatus('error');
    };

    ws.current.onclose = () => {
      console.log('WebSocket connection closed.');
      setStatus('closed');
    };
  }, [onMessage]);

  const disconnect = useCallback(() => {
    if (ws.current) {
      setStatus('closing');
      ws.current.close();
    }
  }, []);

  useEffect(() => {
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return { status, connect, disconnect };
}
