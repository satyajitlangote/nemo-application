import { createApp } from "./app.js";
import { env } from "./config.js";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Nemo API listening on http://127.0.0.1:${env.PORT}`);
});
