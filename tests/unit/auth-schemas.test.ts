import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/modules/auth/schemas";

describe("registerSchema", () => {
  it("accepts valid input and trims/lowercases email and name", () => {
    const result = registerSchema.safeParse({
      name: "  Muhammad Waleed  ",
      email: "  Waleed@CODSync.PK  ",
      password: "securepassword123",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        name: "Muhammad Waleed",
        email: "waleed@codsync.pk",
        password: "securepassword123",
      });
    }
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      name: "Ali Raza",
      email: "ali@example.com",
      password: "short77",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a password longer than 72 characters", () => {
    const result = registerSchema.safeParse({
      name: "Ali Raza",
      email: "ali@example.com",
      password: "a".repeat(73),
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Ali Raza",
      email: "not-an-email",
      password: "securepassword123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a 1-character name", () => {
    const result = registerSchema.safeParse({
      name: "A",
      email: "ali@example.com",
      password: "securepassword123",
    });

    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("lowercases and trims the email", () => {
    const result = loginSchema.safeParse({
      email: "  Seller@Store.PK ",
      password: "mypassword",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("seller@store.pk");
    }
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({
      email: "seller@store.pk",
      password: "",
    });

    expect(result.success).toBe(false);
  });
});
