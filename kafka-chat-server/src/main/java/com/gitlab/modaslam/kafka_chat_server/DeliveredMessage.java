package com.gitlab.modaslam.kafka_chat_server;

import java.time.Instant;
import java.util.UUID;

/** A message as browsers receive it, with the offset Kafka stored it at. */
public record DeliveredMessage(UUID id, String sender, String content, Instant sentAt, long offset) {

	static DeliveredMessage of(ChatMessage message, long offset) {
		return new DeliveredMessage(message.id(), message.sender(), message.content(), message.sentAt(), offset);
	}
}
