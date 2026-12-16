import { Router } from "express";
import { handleRoute, sendError, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { completeOnboarding, getOnboarding, saveSection } from "../services/onboarding.service.js";
import { SECTION_SCHEMAS, isSectionKey, saveSectionBodySchema } from "../validation/onboarding.schema.js";

// The user id always comes from the verified JWT, never from the body, so one
// account cannot read or write another's onboarding.
export const onboardingRouter = Router();

onboardingRouter.get(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const onboarding = await getOnboarding(request.userId);
    sendJson(response, 200, { onboarding });
  }),
);

onboardingRouter.put(
  "/:section",
  requireAuth,
  handleRoute(async (request, response) => {
    const section = request.params.section ?? "";
    if (!isSectionKey(section)) {
      sendError(response, 404, "Unknown section.");
      return;
    }

    const envelope = saveSectionBodySchema.safeParse(request.body);
    if (!envelope.success) {
      sendValidationError(response, envelope.error);
      return;
    }

    const parsed = SECTION_SCHEMAS[section].safeParse(envelope.data.answers ?? {});
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }

    const onboarding = await saveSection(
      request.userId,
      section,
      parsed.data,
      envelope.data.completed,
    );
    sendJson(response, 200, { onboarding });
  }),
);

onboardingRouter.post(
  "/complete",
  requireAuth,
  handleRoute(async (request, response) => {
    const onboarding = await completeOnboarding(request.userId);
    sendJson(response, 200, { onboarding });
  }),
);
