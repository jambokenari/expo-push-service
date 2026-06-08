import { app } from "./server";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Expo Push Service running on port ${PORT}`);
  console.log(`   POST /send         — send immediately`);
  console.log(`   POST /queue         — add to queue`);
  console.log(`   POST /queue/process — process queue`);
  console.log(`   GET  /health        — health check`);
});
