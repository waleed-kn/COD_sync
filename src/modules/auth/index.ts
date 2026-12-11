import "server-only";

export { handlers, signIn, signOut } from "./auth";
export { getCurrentUser, requireUser } from "./current-user";
export type { CurrentUser } from "./current-user";
export {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "./schemas";
export type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "./schemas";
export {
  changeUserPassword,
  getUserProfile,
  registerUser,
  updateUserProfile,
} from "./service";
export type { UserProfile } from "./repository";
export {
  clearFailures,
  getClientIp,
  isBlocked,
  recordFailure,
} from "./throttle";
export type { ThrottleKind } from "./throttle";

export { AuthSplitLayout } from "./components/AuthSplitLayout";
export { LoginForm } from "./components/LoginForm";
export { RegisterForm } from "./components/RegisterForm";
