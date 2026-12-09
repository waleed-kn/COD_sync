import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConflictError } from "@/shared/lib/errors";

vi.mock("@/modules/auth/repository", () => ({
  findUserByEmail: vi.fn(),
  createUser: vi.fn(),
}));

import { createUser, findUserByEmail } from "@/modules/auth/repository";
import { registerUser, verifyCredentials } from "@/modules/auth/service";

const mockedFindUserByEmail = vi.mocked(findUserByEmail);
const mockedCreateUser = vi.mocked(createUser);

describe("auth service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("registerUser", () => {
    it("throws ConflictError when the email already exists", async () => {
      mockedFindUserByEmail.mockResolvedValueOnce({
        id: "user_1",
        name: "Existing Seller",
        email: "seller@codsync.pk",
        passwordHash: "$2b$10$existinghashvalue",
      });

      await expect(
        registerUser({
          name: "New Seller",
          email: "seller@codsync.pk",
          password: "password123",
        })
      ).rejects.toBeInstanceOf(ConflictError);

      expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it("stores a bcrypt hash and never the plain password", async () => {
      mockedFindUserByEmail.mockResolvedValueOnce(null);
      mockedCreateUser.mockResolvedValueOnce({
        id: "user_2",
        name: "Ayesha Khan",
        email: "ayesha@codsync.pk",
      });

      const plainPassword = "MyStrongPassword!2026";
      const created = await registerUser({
        name: "Ayesha Khan",
        email: "Ayesha@CODSync.pk",
        password: plainPassword,
      });

      expect(created).toEqual({
        id: "user_2",
        name: "Ayesha Khan",
        email: "ayesha@codsync.pk",
      });

      expect(mockedCreateUser).toHaveBeenCalledTimes(1);
      const createArg = mockedCreateUser.mock.calls[0][0];
      expect(createArg.email).toBe("ayesha@codsync.pk");
      expect(createArg.passwordHash).not.toBe(plainPassword);
      expect(createArg.passwordHash).toMatch(/^\$2[aby]\$10\$/);
      await expect(
        bcrypt.compare(plainPassword, createArg.passwordHash)
      ).resolves.toBe(true);
    });

    it("maps a Prisma P2002 error from createUser to ConflictError", async () => {
      mockedFindUserByEmail.mockResolvedValueOnce(null);
      const p2002Error = Object.assign(new Error("Unique constraint failed"), {
        code: "P2002",
      });
      mockedCreateUser.mockRejectedValueOnce(p2002Error);

      await expect(
        registerUser({
          name: "Race Seller",
          email: "race@codsync.pk",
          password: "password123",
        })
      ).rejects.toBeInstanceOf(ConflictError);
    });
  });

  describe("verifyCredentials", () => {
    it("returns the user for the correct password", async () => {
      const passwordHash = await bcrypt.hash("CorrectPass123", 10);
      mockedFindUserByEmail.mockResolvedValueOnce({
        id: "user_3",
        name: "Usman Ali",
        email: "usman@codsync.pk",
        passwordHash,
      });

      const result = await verifyCredentials("USMAN@codsync.pk", "CorrectPass123");

      expect(result).toEqual({
        id: "user_3",
        name: "Usman Ali",
        email: "usman@codsync.pk",
      });
      expect(result).not.toHaveProperty("passwordHash");
    });

    it("returns null for a wrong password", async () => {
      const passwordHash = await bcrypt.hash("CorrectPass123", 10);
      mockedFindUserByEmail.mockResolvedValueOnce({
        id: "user_3",
        name: "Usman Ali",
        email: "usman@codsync.pk",
        passwordHash,
      });

      const result = await verifyCredentials("usman@codsync.pk", "WrongPass999");

      expect(result).toBeNull();
    });

    it("returns null for an unknown email", async () => {
      mockedFindUserByEmail.mockResolvedValueOnce(null);

      const result = await verifyCredentials("unknown@codsync.pk", "SomePass123");

      expect(result).toBeNull();
    });
  });
});
