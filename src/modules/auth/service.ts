import bcrypt from "bcryptjs";
import { ConflictError } from "@/shared/lib/errors";
import {
  createUser,
  findUserByEmail,
  type PublicUser,
} from "./repository";
import type { RegisterInput } from "./schemas";

const BCRYPT_COST = 10;

// Valid bcrypt cost-10 hash used when a user is not found so response timing
// does not reveal whether an email address is registered.
const DUMMY_PASSWORD_HASH =
  "$2b$10$C6UzMDM.H6dfI/f/IKcEeO9C7s5lQ4oH9X9N9zQ8eR5nJ9S1xZ6.W";

const DUPLICATE_EMAIL_MESSAGE = "An account with this email already exists.";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();

  const existing = await findUserByEmail(email);
  if (existing) {
    throw new ConflictError(DUPLICATE_EMAIL_MESSAGE);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);

  try {
    return await createUser({ name, email, passwordHash });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new ConflictError(DUPLICATE_EMAIL_MESSAGE);
    }
    throw error;
  }
}

export async function verifyCredentials(
  email: string,
  password: string
): Promise<PublicUser | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserByEmail(normalizedEmail);

  const hashToCompare = user ? user.passwordHash : DUMMY_PASSWORD_HASH;
  const isValid = await bcrypt.compare(password, hashToCompare);

  if (!user || !isValid) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}
