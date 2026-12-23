import { Button } from '@mantine/core';
import classes from './ChatRoom.module.css';
import { Composer } from './Composer';
import { MessageList } from './MessageList';
import { type Connection, useChat } from './useChat';

const connectionText: Record<Connection, string> = {
  connecting: 'Connecting',
  open: 'Connected',
  lost: 'Connection lost, trying again',
};

export function ChatRoom({ name, onLeave }: { name: string; onLeave: () => void }) {
  const { messages, connection } = useChat();

  return (
    <div className={classes.room}>
      <header className={classes.header}>
        <div>
          <h1 className={classes.title}>Group chat</h1>
          <p className={classes.status} data-state={connection} role="status">
            {connectionText[connection]}
          </p>
        </div>
        <div className={classes.me}>
          <span className={classes.name}>{name}</span>
          <Button variant="default" size="xs" onClick={onLeave}>
            Leave
          </Button>
        </div>
      </header>
      <MessageList messages={messages} me={name} />
      <Composer name={name} disabled={connection !== 'open'} />
    </div>
  );
}
