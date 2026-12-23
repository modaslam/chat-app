import { useEffect, useRef } from 'react';
import classes from './MessageList.module.css';
import type { Message } from './useChat';

const nameColours = [
  'light-dark(#8a4b12, #e8ac74)',
  'light-dark(#235d95, #8fc0ee)',
  'light-dark(#8c3158, #ee9dbd)',
  'light-dark(#5c4a9c, #b9abf0)',
  'light-dark(#176d6a, #7fcdc9)',
];

/** The same name always gets the same colour, in every browser. */
function colourFor(name: string) {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.codePointAt(0)!) >>> 0;
  return nameColours[hash % nameColours.length];
}

const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });

export function MessageList({ messages, me }: { messages: Message[]; me: string }) {
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className={classes.empty}>
        <p>No messages since you joined</p>
        <p className={classes.hint}>The room shows what arrives while you are here.</p>
      </div>
    );
  }

  return (
    <div className={classes.scroll} role="log" aria-label="Messages" tabIndex={0}>
      <ol className={classes.list}>
        {messages.map((message, index) => {
          const own = message.sender === me;
          const startsGroup = messages[index - 1]?.sender !== message.sender;
          return (
            <li key={message.id} className={classes.message} data-own={own} data-start={startsGroup}>
              {startsGroup && !own && (
                <span className={classes.sender} style={{ color: colourFor(message.sender) }}>
                  {message.sender}
                </span>
              )}
              <p className={classes.bubble}>{message.content}</p>
              <span className={classes.meta}>
                <time dateTime={message.sentAt}>{time.format(new Date(message.sentAt))}</time>
                <span title="Position of this message in the Kafka topic">offset {message.offset}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <div ref={end} />
    </div>
  );
}
