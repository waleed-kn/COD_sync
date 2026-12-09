import NextAuth from "next-auth";
import { authConfig } from "@/modules/auth/edge";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon\\.ico).*)"],
};
