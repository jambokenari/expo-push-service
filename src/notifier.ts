import { PushMessage, PushTicket, NotifierConfig, QueueJob } from "./types";
import { v4 as uuid } from "uuid";

const EXPO_API_URL = "https://exp.host/--/api/v2/push/send";
const MAX_BATCH_SIZE = 100;

export class Notifier {
  private config: Required<NotifierConfig>;

  constructor(config: NotifierConfig = {}) {
    this.config = {
      expoApiUrl: config.expoApiUrl || EXPO_API_URL,
      maxRetries: config.maxRetries || 3,
      batchSize: config.batchSize || MAX_BATCH_SIZE,
      retryDelayMs: config.retryDelayMs || 1000,
    };
  }

  async send(message: PushMessage): Promise<PushTicket[]> {
    const tickets: PushTicket[] = [];
    const recipients = Array.isArray(message.to) ? message.to : [message.to];

    // Batch into chunks
    for (let i = 0; i < recipients.length; i += this.config.batchSize) {
      const batch = recipients.slice(i, i + this.config.batchSize);
      const batchMessages = batch.map((to) => ({ ...message, to }));

      const response = await fetch(this.config.expoApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batchMessages),
      });

      if (!response.ok) {
        throw new Error(`Expo API error: ${response.status} ${response.statusText}`);
      }

      const data = (await response.json()) as { data: PushTicket[] };
      tickets.push(...data.data);
    }

    return tickets;
  }

  async sendWithRetry(message: PushMessage): Promise<PushTicket[]> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      try {
        return await this.send(message);
      } catch (err) {
        lastError = err as Error;
        if (attempt < this.config.maxRetries) {
          await this.delay(this.config.retryDelayMs * Math.pow(2, attempt));
        }
      }
    }

    throw lastError;
  }

  createJob(message: PushMessage): QueueJob {
    return {
      id: uuid(),
      message,
      status: "pending",
      createdAt: new Date(),
      retries: 0,
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
