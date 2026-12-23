import { Client } from '@stomp/stompjs';
import { useEffect, useState } from 'react';

export type Message = {
  id: string;
  sender: string;
  content: string;
  sentAt: string;
  offset: number;
};

export type Connection = 'connecting' | 'open' | 'lost';

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [connection, setConnection] = useState<Connection>('connecting');

  useEffect(() => {
    const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const client = new Client({
      brokerURL: `${scheme}://${window.location.host}/ws-chat`,
      reconnectDelay: 3000,
      onConnect: () => {
        setConnection('open');
        client.subscribe('/topic/group', (frame) => {
          const message: Message = JSON.parse(frame.body);
          setMessages((current) => [...current, message]);
        });
      },
      onWebSocketClose: () => setConnection('lost'),
    });
    client.activate();
    return () => {
      void client.deactivate();
    };
  }, []);

  return { messages, connection };
}

export async function sendMessage(sender: string, content: string) {
  const response = await fetch('/api/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sender, content }),
  });
  if (!response.ok) throw new Error(`Send failed with status ${response.status}`);
}
