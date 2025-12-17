import { useEffect, useState } from 'react';
import type{ Candidate } from '../types';

export function useWebSocket(url: string) {
  const [data, setData] = useState<Candidate[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    console.log('🔌 Attempting to connect to WebSocket:', url);
    const ws = new WebSocket(url);

    ws.onopen = () => {
      console.log('✅ WebSocket Connected');
      setConnected(true);
    };

    ws.onmessage = (event) => {
      console.log('📨 Received message:', event.data);
      const message = JSON.parse(event.data);
      if (message.type === 'results-update') {
        console.log('📊 Updated data:', message.data);
        setData(message.data);
      }
    };

    ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      setConnected(false);
    };

    ws.onclose = () => {
      console.log('🔌 WebSocket disconnected');
      setConnected(false);
    };

    return () => ws.close();
  }, [url]);

  return { data, connected };
}
