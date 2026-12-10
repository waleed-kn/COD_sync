import "server-only";

import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./edge";
import { loginSchema } from "./schemas";
import { verifyCredentials } from "./service";
import {
  clearFailures,
  getClientIp,
  isBlocked,
  loginThrottleKey,
  recordFailure,
} from "./throttle";

class TooManyAttemptsError extends CredentialsSignin {
  code = "too_many_attempts";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const ip = getClientIp(request?.headers);
        const key = loginThrottleKey(ip, parsed.data.email);

        if (await isBlocked("LOGIN", key)) {
          throw new TooManyAttemptsError();
        }

        const user = await verifyCredentials(
          parsed.data.email,
          parsed.data.password
        );

        if (!user) {
          await recordFailure("LOGIN", key);
          return null;
        }

        await clearFailures("LOGIN", key);
        return user;
      },
    }),
  ],
});
