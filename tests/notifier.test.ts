import { describe, test, expect } from "@jest/globals";
import { Notifier } from "../src/notifier";

describe("Notifier", () => {
  test("createJob creates a pending job", () => {
    const notifier = new Notifier();
    const job = notifier.createJob({
      to: "ExponentPushToken[xxx]",
      title: "Test",
      body: "Hello",
    });

    expect(job.status).toBe("pending");
    expect(job.id).toBeDefined();
    expect(job.createdAt).toBeInstanceOf(Date);
    expect(job.retries).toBe(0);
  });

  test("config has correct defaults", () => {
    const notifier = new Notifier();
    // Access private config through any cast for testing
    const config = (notifier as any).config;

    expect(config.maxRetries).toBe(3);
    expect(config.batchSize).toBe(100);
    expect(config.retryDelayMs).toBe(1000);
  });

  test("custom config overrides defaults", () => {
    const notifier = new Notifier({
      maxRetries: 5,
      batchSize: 50,
      retryDelayMs: 2000,
    });
    const config = (notifier as any).config;

    expect(config.maxRetries).toBe(5);
    expect(config.batchSize).toBe(50);
    expect(config.retryDelayMs).toBe(2000);
  });
});
