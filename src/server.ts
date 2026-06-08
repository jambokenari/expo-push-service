import express from "express";
import { Notifier } from "./notifier";
import { MessageQueue } from "./queue";
import { PushMessage } from "./types";

const app = express();
app.use(express.json());

const notifier = new Notifier();
const queue = new MessageQueue(notifier, { concurrency: 3 });

queue.onComplete((job) => {
  console.log(`✅ Job ${job.id} completed`);
});

queue.onFailed((job) => {
  console.error(`❌ Job ${job.id} failed: ${job.error}`);
});

app.post("/send", async (req, res) => {
  try {
    const message: PushMessage = req.body;
    const tickets = await notifier.sendWithRetry(message);
    res.json({ success: true, tickets });
  } catch (err) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

app.post("/queue", (req, res) => {
  const message: PushMessage = req.body;
  const job = queue.enqueue(message);
  res.json({ success: true, jobId: job.id, position: queue.size });
});

app.post("/queue/process", async (req, res) => {
  await queue.process();
  res.json({
    success: true,
    stats: { size: queue.size, completed: queue.completed, failed: queue.failed },
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", queue: { size: queue.size, pending: queue.pending } });
});

export { app, notifier, queue };
