import { AuthSplitLayout, RegisterForm } from "@/modules/auth";
import { registerAction } from "../actions";

export default function RegisterPage() {
  return (
    <AuthSplitLayout>
      <RegisterForm action={registerAction} />
    </AuthSplitLayout>
  );
}
