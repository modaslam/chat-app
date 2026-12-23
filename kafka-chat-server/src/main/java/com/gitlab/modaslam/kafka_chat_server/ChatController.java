package com.gitlab.modaslam.kafka_chat_server;

import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.KafkaException;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
class ChatController {

	private final KafkaTemplate<String, ChatMessage> kafka;
	private final String topic;

	ChatController(KafkaTemplate<String, ChatMessage> kafka, @Value("${chat.topic}") String topic) {
		this.kafka = kafka;
		this.topic = topic;
	}

	/** Returns once Kafka has stored the message, so the sender knows whether it went through. */
	@PostMapping("/api/send")
	@ResponseStatus(HttpStatus.ACCEPTED)
	void send(@Valid @RequestBody SendRequest request) throws InterruptedException {
		var message = new ChatMessage(UUID.randomUUID(), request.sender().strip(), request.content().strip(),
				Instant.now());
		try {
			kafka.send(topic, message).get(10, TimeUnit.SECONDS);
		}
		catch (KafkaException | ExecutionException | TimeoutException e) {
			throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Kafka did not accept the message", e);
		}
	}
}
