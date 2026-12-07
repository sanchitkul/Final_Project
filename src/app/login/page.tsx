import { AuthForm } from "@/components/AuthForm";
import { loginAction } from "@/lib/actions/auth";

export default function LoginPage() {
  return <AuthForm mode="login" action={loginAction} />;
}
