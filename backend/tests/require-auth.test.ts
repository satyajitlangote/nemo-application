import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { env } from "../src/config.js";
import { signToken } from "../src/lib/token.js";
import { requireAuth } from "../src/middleware/require-auth.js";

type RunResult = {
  status: number;
  body: unknown;
  nextCalled: boolean;
  userId: string | undefined;
};

/** Runs the middleware once against a fake request/response pair. */
function run(authorization?: string): RunResult {
  const result: RunResult = { status: 0, body: undefined, nextCalled: false, userId: undefined };

  const request = {
    headers: authorization ? { authorization } : {},
  } as unknown as Request;

  const response = {
    status(code: number) {
      result.status = code;
      return this;
    },
    json(body: unknown) {
      result.body = body;
      return this;
    },
  } as unknown as Response;

  const next: NextFunction = () => {
    result.nextCalled = true;
    result.userId = request.userId;
  };

  requireAuth(request, response, next);
  return result;
}

describe("requireAuth", () => {
  it("rejects a request with no Authorization header", () => {
    const result = run();

    expect(result.status).toBe(401);
    expect(result.nextCalled).toBe(false);
    expect(result.body).toEqual({ error: "Sign in to continue." });
  });

  it("rejects a header that is not a bearer token", () => {
    const result = run("Basic dXNlcjpwYXNz");

    expect(result.status).toBe(401);
    expect(result.nextCalled).toBe(false);
  });

  it("rejects a token signed with the wrong secret", () => {
    const forged = jwt.sign({ sub: "user-b" }, "not-the-real-secret", { expiresIn: "7d" });
    const result = run(`Bearer ${forged}`);

    expect(result.status).toBe(401);
    expect(result.nextCalled).toBe(false);
    expect(result.body).toEqual({ error: "Your session expired. Sign in again." });
  });

  it("rejects a garbage token", () => {
    const result = run("Bearer not-a-jwt-at-all");

    expect(result.status).toBe(401);
    expect(result.nextCalled).toBe(false);
  });

  it("rejects an expired token", () => {
    const expired = jwt.sign({ sub: "user-a" }, env.JWT_SECRET, { expiresIn: -60 });
    const result = run(`Bearer ${expired}`);

    expect(result.status).toBe(401);
    expect(result.nextCalled).toBe(false);
  });

  it("accepts a valid token and exposes the token's own user id", () => {
    const result = run(`Bearer ${signToken("user-a")}`);

    expect(result.status).toBe(0);
    expect(result.nextCalled).toBe(true);
    // The user id comes from the signature, never from anything the caller sent.
    expect(result.userId).toBe("user-a");
  });
});
