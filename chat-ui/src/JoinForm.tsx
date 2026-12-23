import { Button, TextInput, Title } from '@mantine/core';
import { type FormEvent, useState } from 'react';
import classes from './JoinForm.module.css';

const route = [
  ['Your browser', 'posts the message to the server'],
  ['Kafka', 'stores it and gives it an offset'],
  ['The server', 'reads it back from the topic'],
  ['Everyone in the room', 'receives it over WebSocket'],
];

export function JoinForm({ onJoin }: { onJoin: (name: string) => void }) {
  const [name, setName] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim()) onJoin(name.trim());
  }

  return (
    <main className={classes.page}>
      <form className={classes.form} onSubmit={submit}>
        <Title order={1} className={classes.title}>
          Group chat over Kafka
        </Title>
        <p className={classes.intro}>One room, no accounts. Open it in two windows to talk to yourself.</p>
        <TextInput
          label="Your name"
          size="md"
          maxLength={40}
          autoComplete="nickname"
          autoFocus
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
        />
        <Button type="submit" size="md" disabled={!name.trim()} className={classes.submit}>
          Join the room
        </Button>
      </form>

      <section className={classes.route} aria-labelledby="route-title">
        <h2 id="route-title" className={classes.routeTitle}>
          The route a message takes
        </h2>
        <ol className={classes.stops}>
          {route.map(([who, what]) => (
            <li key={who}>
              <strong>{who}</strong>
              <span>{what}</span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
