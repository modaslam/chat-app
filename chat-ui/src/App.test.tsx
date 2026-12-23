import { MantineProvider } from '@mantine/core';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { App } from './App';
import type { Message } from './useChat';

type Options = { onConnect: () => void; onWebSocketClose: () => void };
type Handler = (frame: { body: string }) => void;

const socket = vi.hoisted(() => ({ options: null as unknown, handler: null as unknown }));

vi.mock('@stomp/stompjs', () => ({
  Client: class {
    constructor(options: Options) {
      socket.options = options;
    }
    activate() {}
    deactivate() {
      return Promise.resolve();
    }
    subscribe(_topic: string, handler: Handler) {
      socket.handler = handler;
    }
  },
}));

const connect = () => act(() => (socket.options as Options).onConnect());

function receive(...messages: Partial<Message>[]) {
  act(() => {
    for (const message of messages) {
      (socket.handler as Handler)({ body: JSON.stringify({ sentAt: '2026-01-05T10:00:00Z', ...message }) });
    }
  });
}

async function join(name: string) {
  render(
    <MantineProvider>
      <App />
    </MantineProvider>,
  );
  await userEvent.type(screen.getByLabelText('Your name'), name);
  await userEvent.click(screen.getByRole('button', { name: 'Join the room' }));
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 202 })));
});

test('a name is needed to join', async () => {
  await join('   ');
  expect(screen.getByLabelText('Your name')).toBeDefined();
});

test('messages that arrive together are all kept', async () => {
  await join('Asha');
  connect();
  receive({ id: '1', sender: 'Ben', content: 'one', offset: 7 }, { id: '2', sender: 'Ben', content: 'two', offset: 8 });

  expect(screen.getByText('one')).toBeDefined();
  expect(screen.getByText('two')).toBeDefined();
  expect(screen.getByText('offset 8')).toBeDefined();
  expect(screen.getAllByText('Ben')).toHaveLength(1);
});

test('Enter sends the message and clears the box', async () => {
  await join('Asha');
  connect();
  const box = screen.getByLabelText<HTMLTextAreaElement>('Message');
  await userEvent.type(box, 'hello{Enter}');

  expect(fetch).toHaveBeenCalledWith(
    '/api/send',
    expect.objectContaining({ body: JSON.stringify({ sender: 'Asha', content: 'hello' }) }),
  );
  expect(box.value).toBe('');
});

test('a message that could not be sent stays in the box', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 503 })));
  await join('Asha');
  connect();
  const box = screen.getByLabelText<HTMLTextAreaElement>('Message');
  await userEvent.type(box, 'hello{Enter}');

  expect(await screen.findByText(/Not sent/)).toBeDefined();
  expect(box.value).toBe('hello');
});

test('a lost connection is shown', async () => {
  await join('Asha');
  connect();
  act(() => (socket.options as Options).onWebSocketClose());
  expect(screen.getByRole('status').textContent).toMatch(/Connection lost/);
});
