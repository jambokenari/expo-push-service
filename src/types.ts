export interface PushMessage {
  to: string | string[];
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: string;
  badge?: number;
  channelId?: string;
  ttl?: number;
  priority?: "default" | "normal" | "high";
}

export interface PushTicket {
  id: string;
  status: "ok" | "error";
  message?: string;
  details?: Record<string, unknown>;
}

export interface PushReceipt {
  id: string;
  status: "ok" | "error";
  message?: string;
  details?: Record<string, unknown>;
}

export interface QueueJob {
  id: string;
  message: PushMessage;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: Date;
  completedAt?: Date;
  error?: string;
  retries: number;
}

export interface NotifierConfig {
  expoApiUrl?: string;
  maxRetries?: number;
  batchSize?: number;
  retryDelayMs?: number;
}
