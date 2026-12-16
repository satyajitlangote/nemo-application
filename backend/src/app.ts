import cors from "cors";
import express from "express";
import { sendUnknownError } from "./lib/error-handler.js";
import { sendError } from "./lib/http.js";
import { authRouter } from "./routes/auth.routes.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);

  app.use((_request, response) => {
    sendError(response, 404, "Route not found.");
  });

  app.use((error: unknown, _request: express.Request, response: express.Response) => {
    sendUnknownError(response, error);
  });

  return app;
}
