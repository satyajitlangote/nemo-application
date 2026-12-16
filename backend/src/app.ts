import cors from "cors";
import express from "express";
import { sendUnknownError } from "./lib/error-handler.js";
import { sendError } from "./lib/http.js";
import { authRouter } from "./routes/auth.routes.js";
import { onboardingRouter } from "./routes/onboarding.routes.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/onboarding", onboardingRouter);

  app.use((_request, response) => {
    sendError(response, 404, "Route not found.");
  });

  // Express only treats a middleware as an error handler when it declares all
  // four parameters, so the fourth one has to be here even though it is unused.
  app.use(
    (
      error: unknown,
      _request: express.Request,
      response: express.Response,
      _next: express.NextFunction,
    ) => {
      sendUnknownError(response, error);
    },
  );

  return app;
}
