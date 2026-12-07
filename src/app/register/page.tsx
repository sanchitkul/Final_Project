import { AuthForm } from "@/components/AuthForm";
import { registerAction } from "@/lib/actions/auth";

export default function RegisterPage() {
  return <AuthForm mode="register" action={registerAction} />;
}
