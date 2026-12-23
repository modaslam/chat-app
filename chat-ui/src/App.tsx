import { useState } from 'react';
import { ChatRoom } from './ChatRoom';
import { JoinForm } from './JoinForm';

export function App() {
  const [name, setName] = useState<string | null>(null);

  return name ? <ChatRoom name={name} onLeave={() => setName(null)} /> : <JoinForm onJoin={setName} />;
}
