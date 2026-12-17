import { Router } from "express";
import { handleRoute, sendError, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from "../services/transaction.service.js";
import {
  createTransactionSchema,
  listQuerySchema,
  updateTransactionSchema,
} from "../validation/transaction.schema.js";

// The user id always comes from the verified JWT, never from the body, so
// one account cannot read or write another's transactions.
export const transactionsRouter = Router();

transactionsRouter.get(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = listQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    sendJson(response, 200, await listTransactions(request.userId, parsed.data));
  }),
);

transactionsRouter.post(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = createTransactionSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const transaction = await createTransaction(request.userId, parsed.data);
    sendJson(response, 201, { transaction });
  }),
);

transactionsRouter.put(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = updateTransactionSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const transaction = await updateTransaction(request.userId, request.params.id ?? "", parsed.data);
    if (!transaction) {
      sendError(response, 404, "Transaction not found.");
      return;
    }
    sendJson(response, 200, { transaction });
  }),
);

transactionsRouter.delete(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const removed = await deleteTransaction(request.userId, request.params.id ?? "");
    if (!removed) {
      sendError(response, 404, "Transaction not found.");
      return;
    }
    sendJson(response, 200, { ok: true });
  }),
);
