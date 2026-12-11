import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import {
  changePasswordSchema,
  updateProfileSchema,
} from "@/modules/auth/schemas";

const mockFindUserById = vi.fn();
const mockFindUserPasswordById = vi.fn();
const mockUpdateUserName = vi.fn();
const mockUpdateUserPassword = vi.fn();

vi.mock("@/modules/auth/repository", () => ({
  findUserByEmail: vi.fn(),
  createUser: vi.fn(),
  findUserById: (...args: unknown[]) => mockFindUserById(...args),
  findUserPasswordById: (...args: unknown[]) =>
    mockFindUserPasswordById(...args),
  updateUserName: (...args: unknown[]) => mockUpdateUserName(...args),
  updateUserPassword: (...args: unknown[]) => mockUpdateUserPassword(...args),
}));

import {
  changeUserPassword,
  updateUserProfile,
} from "@/modules/auth/service";

describe("settings schemas", () => {
  it("validates updateProfileSchema", () => {
    expect(updateProfileSchema.safeParse({ name: "  Ayesha Store  " })).toEqual({
      success: true,
      data: { name: "Ayesha Store" },
    });
    expect(updateProfileSchema.safeParse({ name: "A" }).success).toBe(false);
  });

  it("validates changePasswordSchema including confirmation match", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "OldPassword1!",
        newPassword: "NewPassword1!",
        confirmPassword: "NewPassword1!",
      }).success
    ).toBe(true);

    const mismatch = changePasswordSchema.safeParse({
      currentPassword: "OldPassword1!",
      newPassword: "NewPassword1!",
      confirmPassword: "DifferentPassword1!",
    });
    expect(mismatch.success).toBe(false);
  });
});

describe("settings auth service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates user profile name and throws NotFoundError if missing", async () => {
    mockFindUserById.mockResolvedValueOnce(null);
    await expect(
      updateUserProfile("missing-id", { name: "New Store" })
    ).rejects.toBeInstanceOf(NotFoundError);

    mockFindUserById.mockResolvedValueOnce({
      id: "u1",
      name: "Old",
      email: "a@b.pk",
      createdAt: new Date(),
    });
    mockUpdateUserName.mockResolvedValueOnce({
      id: "u1",
      name: "New Store",
      email: "a@b.pk",
    });

    const updated = await updateUserProfile("u1", { name: "  New Store  " });
    expect(mockUpdateUserName).toHaveBeenCalledWith("u1", "New Store");
    expect(updated.name).toBe("New Store");
  });

  it("verifies current password before hashing and storing new password", async () => {
    const oldHash = await bcrypt.hash("OldPassword1!", 10);
    mockFindUserPasswordById.mockResolvedValueOnce({
      id: "u1",
      passwordHash: oldHash,
    });

    await expect(
      changeUserPassword("u1", {
        currentPassword: "WrongPassword!",
        newPassword: "NewPassword1!",
        confirmPassword: "NewPassword1!",
      })
    ).rejects.toBeInstanceOf(ValidationError);
    expect(mockUpdateUserPassword).not.toHaveBeenCalled();

    mockFindUserPasswordById.mockResolvedValueOnce({
      id: "u1",
      passwordHash: oldHash,
    });

    await changeUserPassword("u1", {
      currentPassword: "OldPassword1!",
      newPassword: "NewPassword1!",
      confirmPassword: "NewPassword1!",
    });

    expect(mockUpdateUserPassword).toHaveBeenCalledTimes(1);
    const savedHash = mockUpdateUserPassword.mock.calls[0][1] as string;
    expect(savedHash).not.toBe("NewPassword1!");
    expect(await bcrypt.compare("NewPassword1!", savedHash)).toBe(true);
  });
});
