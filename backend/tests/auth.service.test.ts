import bcrypt from "bcrypt";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import { HttpError } from "../src/lib/http-error.js";
import { changePassword, deleteAccount, updateProfile } from "../src/services/auth.service.js";

const CURRENT_PASSWORD = "correct-horse";

async function seedUser(): Promise<void> {
  resetDb();
  const passwordHash = await bcrypt.hash(CURRENT_PASSWORD, 4);
  db.user.push({
    id: "user-1",
    name: "Sam",
    email: "sam@example.com",
    passwordHash,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

beforeEach(seedUser);

async function expectHttpError(promise: Promise<unknown>, status: number): Promise<void> {
  const failure = await promise.then(
    () => null,
    (error: unknown) => error,
  );
  expect(failure).toBeInstanceOf(HttpError);
  expect((failure as HttpError).status).toBe(status);
}

describe("updateProfile", () => {
  it("renames the account and returns only public fields", async () => {
    const user = await updateProfile("user-1", { name: "Riya" });

    expect(user).toEqual({ id: "user-1", name: "Riya", email: "sam@example.com" });
    expect(db.user[0]?.name).toBe("Riya");
  });

  it("answers 404 when the account is already gone", async () => {
    await expectHttpError(updateProfile("missing", { name: "Nobody" }), 404);
  });
});

describe("changePassword", () => {
  it("replaces the hash so the new password verifies and the old one stops", async () => {
    await changePassword("user-1", {
      currentPassword: CURRENT_PASSWORD,
      newPassword: "new-passphrase",
    });

    const stored = String(db.user[0]?.passwordHash);
    expect(await bcrypt.compare("new-passphrase", stored)).toBe(true);
    expect(await bcrypt.compare(CURRENT_PASSWORD, stored)).toBe(false);
  });

  it("answers 400 - not 401 - when the current password is wrong", async () => {
    await expectHttpError(
      changePassword("user-1", { currentPassword: "wrong", newPassword: "new-passphrase" }),
      400,
    );
    expect(await bcrypt.compare(CURRENT_PASSWORD, String(db.user[0]?.passwordHash))).toBe(true);
  });

  it("answers 404 when the account no longer exists", async () => {
    await expectHttpError(
      changePassword("missing", { currentPassword: "x", newPassword: "new-passphrase" }),
      404,
    );
  });
});

describe("deleteAccount", () => {
  it("removes the account once the password is confirmed", async () => {
    await deleteAccount("user-1", { password: CURRENT_PASSWORD });

    expect(db.user).toHaveLength(0);
  });

  it("keeps the account when the password is wrong", async () => {
    await expectHttpError(deleteAccount("user-1", { password: "wrong" }), 400);
    expect(db.user).toHaveLength(1);
  });

  it("answers 404 when the account no longer exists", async () => {
    await expectHttpError(deleteAccount("missing", { password: "x" }), 404);
  });
});
