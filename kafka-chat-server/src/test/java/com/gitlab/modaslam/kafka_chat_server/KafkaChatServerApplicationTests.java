package com.gitlab.modaslam.kafka_chat_server;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Type;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.kafka.config.KafkaListenerEndpointRegistry;
import org.springframework.kafka.test.context.EmbeddedKafka;
import org.springframework.kafka.test.utils.ContainerTestUtils;
import org.springframework.messaging.converter.JacksonJsonMessageConverter;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.web.client.RestClient;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@EmbeddedKafka(partitions = 1)
class KafkaChatServerApplicationTests {

	@LocalServerPort
	int port;

	@Autowired
	KafkaListenerEndpointRegistry listeners;

	@BeforeEach
	void waitForConsumer() {
		listeners.getListenerContainers().forEach(container -> ContainerTestUtils.waitForAssignment(container, 1));
	}

	@Test
	void deliversMessagesInOrderWithTheirOffsets() throws Exception {
		var received = subscribe();

		assertThat(send("Asha", "first").value()).isEqualTo(202);
		assertThat(send("Ben", "  second  ").value()).isEqualTo(202);

		var first = received.poll(10, TimeUnit.SECONDS);
		var second = received.poll(10, TimeUnit.SECONDS);
		assertThat(first).isNotNull();
		assertThat(second).isNotNull();
		assertThat(first.sender()).isEqualTo("Asha");
		assertThat(first.content()).isEqualTo("first");
		assertThat(second.content()).isEqualTo("second");
		assertThat(second.offset()).isEqualTo(first.offset() + 1);
	}

	@Test
	void rejectsMessagesWithoutSenderOrContent() {
		assertThat(send("", "hello").value()).isEqualTo(400);
		assertThat(send("Asha", "   ").value()).isEqualTo(400);
	}

	private HttpStatusCode send(String sender, String content) {
		return RestClient.create("http://localhost:" + port).post().uri("/api/send")
				.contentType(MediaType.APPLICATION_JSON)
				.body(new SendRequest(sender, content))
				.exchange((request, response) -> response.getStatusCode());
	}

	private BlockingQueue<DeliveredMessage> subscribe() throws Exception {
		var received = new LinkedBlockingQueue<DeliveredMessage>();
		var client = new WebSocketStompClient(new StandardWebSocketClient());
		client.setMessageConverter(new JacksonJsonMessageConverter());
		var session = client.connectAsync("ws://localhost:" + port + "/ws-chat", new StompSessionHandlerAdapter() {
		}).get(10, TimeUnit.SECONDS);
		session.subscribe(WebSocketConfig.GROUP_TOPIC, new StompFrameHandler() {
			@Override
			public Type getPayloadType(StompHeaders headers) {
				return DeliveredMessage.class;
			}

			@Override
			public void handleFrame(StompHeaders headers, Object payload) {
				received.add((DeliveredMessage) payload);
			}
		});
		// The simple broker does not confirm subscriptions, so give it a moment
		Thread.sleep(500);
		return received;
	}
}
