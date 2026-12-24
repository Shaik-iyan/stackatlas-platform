import { useState } from "react";
import { Link } from "react-router";
import { AuthForm, Field } from "../components/AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { requestPasswordReset } from "../services/authServices";

export function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const form = useFormSubmit(async (data) => {
    setMessage("");
    setMessage(await requestPasswordReset(String(data.get("email")).trim()));
  });

  return (
    <AuthForm
      title="Forgot password"
      submitLabel="Send reset link"
      error={form.error}
      pending={form.pending}
      onSubmit={form.onSubmit}
      footer={<Link className="text-indigo-400 hover:text-indigo-300" to="/login">Back to log in</Link>}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      {message && <p role="status" className="text-sm text-emerald-400">{message}</p>}
    </AuthForm>
  );
}
