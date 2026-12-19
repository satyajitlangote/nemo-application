import { Router } from "express";
import { handleRoute, sendJson } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { loadSampleData } from "../services/demo.service.js";

// Demo helper: swaps the caller's money data for a ready-made sample set.
export const demoRouter = Router();

demoRouter.post(
  "/sample-data",
  requireAuth,
  handleRoute(async (request, response) => {
    const counts = await loadSampleData(request.userId);
    sendJson(response, 200, { counts });
  }),
);
