import { Link } from "react-router";
import { AuthForm, Field } from "../components/AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { useAuth } from "../context/AuthContext";

export function SignupPage() {
  const { signup, login } = useAuth();

  const form = useFormSubmit(async (data) => {
    const value = (key: string) => String(data.get(key) ?? "");
    const email = value("email");
    const password = value("password");
    const organization = value("organizationName").trim() || undefined;

    await signup(value("name"), email, password, organization);
    await login(email, password);
  });

  return (
    <AuthForm
      title="Create account"
      error={form.error}
      pending={form.pending}
      onSubmit={form.onSubmit}
      footer={<>Already have an account? <Link className="text-indigo-400 hover:text-indigo-300" to="/login">Log in</Link></>}
    >
      <Field label="Full name" name="name" type="text" autoComplete="name" pattern=".*\\S.*" title="Enter at least one non-space character." required />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password (at least 8 characters)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Field label="Organization name (optional)" name="organizationName" type="text" autoComplete="organization" />
    </AuthForm>
  );
}
