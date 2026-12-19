import cors from "cors";
import express from "express";
import { sendUnknownError } from "./lib/error-handler.js";
import { sendError } from "./lib/http.js";
import { aiContextRouter } from "./routes/ai-context.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { budgetsRouter } from "./routes/budget.routes.js";
import { chatRouter } from "./routes/chat.routes.js";
import { demoRouter } from "./routes/demo.routes.js";
import { goalsRouter } from "./routes/goal.routes.js";
import { incomeSourcesRouter } from "./routes/income-sources.routes.js";
import { onboardingRouter } from "./routes/onboarding.routes.js";
import { profileRouter } from "./routes/profile.routes.js";
import { statementRouter } from "./routes/statement.routes.js";
import { summaryRouter } from "./routes/summary.routes.js";
import { transactionsRouter } from "./routes/transactions.routes.js";
import { voiceRouter } from "./routes/voice.routes.js";

export function createApp() {
  const app = express();

  app.use(cors());
  // Statement reviews can carry hundreds of rows; the default 100 kb is tight.
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/profile", profileRouter);
  app.use("/api/onboarding", onboardingRouter);
  // Mounted deeper than the onboarding router, so its PUT /:section never
  // claims the voice path; POST /voice falls through to here.
  app.use("/api/onboarding/voice", voiceRouter);
  app.use("/api/transactions", transactionsRouter);
  app.use("/api/income-sources", incomeSourcesRouter);
  app.use("/api/budgets", budgetsRouter);
  app.use("/api/goals", goalsRouter);
  app.use("/api/statements", statementRouter);
  app.use("/api/chat", chatRouter);
  app.use("/api/demo", demoRouter);
  // Mounted at /api so the summary path is /summary.
  app.use("/api", summaryRouter);
  app.use("/api/ai", aiContextRouter);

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
