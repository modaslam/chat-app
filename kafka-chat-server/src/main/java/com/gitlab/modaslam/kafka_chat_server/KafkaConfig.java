package com.gitlab.modaslam.kafka_chat_server;

import org.apache.kafka.clients.admin.NewTopic;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
class KafkaConfig {

	/** One partition keeps the whole room in the order Kafka received it. */
	@Bean
	NewTopic chatTopic(@Value("${chat.topic}") String topic) {
		return TopicBuilder.name(topic).partitions(1).replicas(1).build();
	}
}
