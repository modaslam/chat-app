package com.gitlab.modaslam.kafka_chat_server;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SendRequest(
		@NotBlank @Size(max = 40) String sender,
		@NotBlank @Size(max = 2000) String content) {
}
