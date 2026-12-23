import { Button, Textarea } from '@mantine/core';
import { type FormEvent, type KeyboardEvent, useState } from 'react';
import classes from './Composer.module.css';
import { sendMessage } from './useChat';

export function Composer({ name, disabled }: { name: string; disabled: boolean }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const canSend = !disabled && !sending && text.trim() !== '';

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    setSending(true);
    setFailed(false);
    try {
      await sendMessage(name, text);
      // Keep anything typed while the message was on its way
      setText((current) => (current === text ? '' : current));
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  }

  return (
    <form className={classes.bar} onSubmit={submit}>
      <div className={classes.row}>
        <Textarea
          aria-label="Message"
          placeholder="Write a message"
          size="md"
          autosize
          minRows={1}
          maxRows={6}
          maxLength={2000}
          autoFocus
          className={classes.input}
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          onKeyDown={onKeyDown}
          error={failed && 'Not sent. Your message is still here, so you can try again.'}
        />
        <Button type="submit" size="md" disabled={!canSend}>
          Send
        </Button>
      </div>
    </form>
  );
}
