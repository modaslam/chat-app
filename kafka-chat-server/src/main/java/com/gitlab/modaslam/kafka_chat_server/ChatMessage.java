package com.gitlab.modaslam.kafka_chat_server;

import java.time.Instant;
import java.util.UUID;

/** A message as it is stored in the Kafka topic. */
public record ChatMessage(UUID id, String sender, String content, Instant sentAt) {
}
