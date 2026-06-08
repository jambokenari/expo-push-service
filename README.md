# expo-push-service

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)

Backend service for sending Expo push notifications with message queuing, batching, and retry logic.

## Features

- 📤 **Direct Send** — immediate push notification delivery
- 📬 **Message Queuing** — enqueue messages for batch processing
- 🔄 **Retry Logic** — exponential backoff on failures
- 📦 **Batching** — automatically splits large recipient lists
- 📊 **Queue Stats** — monitor pending, completed, and failed jobs
- ❤️ **Health Check** — endpoint for monitoring

## Quick Start

```bash
npm install
npm run build
npm start
```

## API

### `POST /send` — Send immediately

```json
{
  "to": "ExponentPushToken[xxx]",
  "title": "Hello!",
  "body": "This is a push notification",
  "data": { "screen": "home" }
}
```

### `POST /queue` — Add to queue

```json
{
  "to": ["ExponentPushToken[aaa]", "ExponentPushToken[bbb]"],
  "title": "Broadcast",
  "body": "Message to all users"
}
```

### `POST /queue/process` — Process queued messages

Returns queue statistics after processing.

### `GET /health` — Health check

```json
{ "status": "ok", "queue": { "size": 5, "pending": 3 } }
```

## License

[MIT](LICENSE)
