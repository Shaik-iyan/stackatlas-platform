import { useAuth } from "../context/AuthContext";

export function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div>
            <p className="text-sm text-indigo-400">StackAtlas workspace</p>
            <h1 className="mt-1 text-2xl font-bold">Dashboard</h1>
          </div>
          <button
            onClick={() => void logout()}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
          >
            Log out
          </button>
        </header>
        <section className="mt-10 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-xl font-semibold">Welcome, {user?.name}</h2>
          <p className="mt-2 text-slate-400">{user?.email}</p>
          <p className="mt-6 text-sm text-slate-500">Your protected workspace is ready. We'll build the platform modules here next.</p>
        </section>
      </div>
    </main>
  );
}
