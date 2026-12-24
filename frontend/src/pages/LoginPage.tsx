import { Link } from "react-router";
import { AuthForm, Field } from "../components/AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useAuth } from "../context/useAuth";

export function LoginPage() {
  const { login } = useAuth();
  const form = useFormSubmit((data) =>
    login(String(data.get("email")), String(data.get("password")))
  );

  return (
    <AuthForm
      title="Log in"
      error={form.error}
      pending={form.pending}
      onSubmit={form.onSubmit}
      footer={<>Don't have an account? <Link className="text-indigo-400 hover:text-indigo-300" to="/signup">Sign up</Link></>}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <Link className="block text-sm text-indigo-400 hover:text-indigo-300" to="/forgot-password">
        Forgot password?
      </Link>
    </AuthForm>
  );
}
