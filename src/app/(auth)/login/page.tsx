import { AuthSplitLayout, LoginForm } from "@/modules/auth";
import { loginAction } from "../actions";

export default function LoginPage() {
  return (
    <AuthSplitLayout>
      <LoginForm action={loginAction} />
    </AuthSplitLayout>
  );
}
