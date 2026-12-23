# Security policy

## Report a vulnerability

Use [private vulnerability reporting](https://github.com/modaslam/chat-app/security/advisories/new) and leave the details out of public issues. Say which commit you looked at, how to reproduce the problem and what an attacker could do with it.

Fixes go to the default branch. Older commits are not maintained.

## Before you put this on a network

This is a demo. It has no accounts, so anyone who can reach it can read the room and post under any name. Kafka runs without a password or encryption. The Compose file only opens ports on your own machine for that reason. Add authentication, TLS and rate limiting before you expose it.
