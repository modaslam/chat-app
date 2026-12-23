# chat-app

A group chat where every message goes through Apache Kafka before anyone sees it, including the person who wrote it. The number next to each message is its offset in the Kafka topic.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/chat-dark.png">
  <img src="docs/chat.png" alt="Three people chatting. Each message shows the time and its Kafka offset.">
</picture>

## Run it

You need Docker.

```sh
docker compose up --build
```

Open http://localhost:3000 in two windows and join with two different names.

## How a message travels

1. The browser posts the message to `/api/send`.
2. The server writes it to the `chat-messages` topic and answers once Kafka has stored it. If Kafka is down, the browser says the message was not sent and keeps the text.
3. A listener on the server reads the message back from the topic.
4. The server broadcasts it over WebSocket to everyone in the room.

The topic has one partition, so everyone sees messages in the same order. Each server instance reads with its own consumer group, so you can run several and each one still delivers every message to the browsers connected to it.

There are no accounts, and the room only shows messages that arrive while you are in it.

## Work on the code

The server is Spring Boot 4 on Java 25. The UI is React and TypeScript, built with Vite, with [Mantine](https://mantine.dev) for the form controls.

Start Kafka, then the server and the UI in separate terminals:

```sh
docker compose up kafka
```

```sh
cd kafka-chat-server
./mvnw spring-boot:run
```

```sh
cd chat-ui
npm install
npm run dev
```

The UI runs on http://localhost:3000 and passes API calls on to the server on port 50000.

Run the tests with `./mvnw verify` in `kafka-chat-server` and `npm test` in `chat-ui`. The server tests start their own Kafka, so you don't need one running.
