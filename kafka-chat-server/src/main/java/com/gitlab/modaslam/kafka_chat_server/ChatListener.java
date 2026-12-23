package com.gitlab.modaslam.kafka_chat_server;

import org.apache.kafka.clients.consumer.ConsumerRecord;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

/** Reads messages back from Kafka and broadcasts them over WebSocket. */
@Component
class ChatListener {

	private final SimpMessagingTemplate broker;

	ChatListener(SimpMessagingTemplate broker) {
		this.broker = broker;
	}

	@KafkaListener(topics = "${chat.topic}")
	void deliver(ConsumerRecord<String, ChatMessage> record) {
		broker.convertAndSend(WebSocketConfig.GROUP_TOPIC, DeliveredMessage.of(record.value(), record.offset()));
	}
}
