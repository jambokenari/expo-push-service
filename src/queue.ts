import { QueueJob, PushMessage } from "./types";
import { Notifier } from "./notifier";
import { v4 as uuid } from "uuid";

export interface QueueConfig {
  concurrency?: number;
  processIntervalMs?: number;
}

export class MessageQueue {
  private queue: QueueJob[] = [];
  private processing = false;
  private notifier: Notifier;
  private config: Required<QueueConfig>;
  private onJobComplete?: (job: QueueJob) => void;
  private onJobFailed?: (job: QueueJob) => void;

  constructor(notifier: Notifier, config: QueueConfig = {}) {
    this.notifier = notifier;
    this.config = {
      concurrency: config.concurrency || 5,
      processIntervalMs: config.processIntervalMs || 100,
    };
  }

  onComplete(callback: (job: QueueJob) => void): void {
    this.onJobComplete = callback;
  }

  onFailed(callback: (job: QueueJob) => void): void {
    this.onJobFailed = callback;
  }

  enqueue(message: PushMessage): QueueJob {
    const job: QueueJob = {
      id: uuid(),
      message,
      status: "pending",
      createdAt: new Date(),
      retries: 0,
    };
    this.queue.push(job);
    return job;
  }

  async process(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const pendingJobs = this.queue
        .filter((j) => j.status === "pending")
        .slice(0, this.config.concurrency);

      if (pendingJobs.length === 0) break;

      await Promise.all(pendingJobs.map((job) => this.processJob(job)));
    }

    this.processing = false;
  }

  private async processJob(job: QueueJob): Promise<void> {
    job.status = "processing";

    try {
      const tickets = await this.notifier.sendWithRetry(job.message);
      job.status = "completed";
      job.completedAt = new Date();
      this.onJobComplete?.(job);
    } catch (err) {
      job.retries++;
      if (job.retries >= 3) {
        job.status = "failed";
        job.error = (err as Error).message;
        this.onJobFailed?.(job);
      } else {
        job.status = "pending"; // Retry
      }
    }
  }

  get size(): number {
    return this.queue.length;
  }

  get pending(): number {
    return this.queue.filter((j) => j.status === "pending").length;
  }

  get completed(): number {
    return this.queue.filter((j) => j.status === "completed").length;
  }

  get failed(): number {
    return this.queue.filter((j) => j.status === "failed").length;
  }

  clear(): void {
    this.queue = [];
  }
}
