import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AuthForm, Field } from "../components/AuthForm";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { resetPassword } from "../services/authServices";

const linkClass = "text-indigo-400 hover:text-indigo-300";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [done, setDone] = useState(false);
  const [mismatch, setMismatch] = useState(false);

  const form = useFormSubmit(async (data) => {
    const password = String(data.get("password"));
    if (password !== String(data.get("confirm"))) {
      setMismatch(true);
      return;
    }
    setMismatch(false);
    await resetPassword(token ?? "", password);
    setDone(true);
  });

  if (!token || done) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-4 text-center text-white">
        <p role="status">
          {done ? "Your password has been reset." : "This reset link is incomplete."}
        </p>
        {/* A full page load clears the old login, which the server has revoked. */}
        {done ? (
          <a href="/login" className={linkClass}>Log in with your new password</a>
        ) : (
          <Link to="/forgot-password" className={linkClass}>Request a new link</Link>
        )}
      </main>
    );
  }

  return (
    <AuthForm
      title="Reset password"
      error={mismatch ? "The passwords don't match." : form.error}
      pending={form.pending}
      onSubmit={form.onSubmit}
      footer={<Link className={linkClass} to="/forgot-password">Request a new link</Link>}
    >
      <Field label="New password (at least 8 characters)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
    </AuthForm>
  );
}
