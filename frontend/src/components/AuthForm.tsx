import type { ComponentProps, ReactNode } from "react";

export function Field({
  label,
  ...input
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="block text-sm text-slate-300">
      {label}
      <input
        {...input}
        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500"
      />
    </label>
  );
}

type Props = ComponentProps<"form"> & {
  title: string;
  error: string;
  pending: boolean;
  footer: ReactNode;
  submitLabel?: string;
};

export function AuthForm({
  title,
  error,
  pending,
  footer,
  submitLabel,
  children,
  ...form
}: Props) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <form {...form} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <h1 className="text-2xl font-bold">{title}</h1>
        {children}
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-indigo-600 py-2 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Please wait…" : submitLabel ?? title}
        </button>
        <p className="text-sm text-slate-400">{footer}</p>
      </form>
    </main>
  );
}
