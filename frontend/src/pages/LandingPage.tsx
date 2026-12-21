import { Link } from "react-router";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-8 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-tight">StackAtlas</Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:text-white">Log in</Link>
            <Link to="/signup" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500">Get started</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-8 py-20">
        <section className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-indigo-400">Your development workspace</p>
          <h1 className="text-5xl font-bold leading-tight md:text-6xl">Everything your team needs to build better software.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
            Manage organizations, projects, teams, repositories and development services from one platform.
          </p>
          <Link to="/signup" className="mt-8 inline-flex rounded-lg bg-indigo-600 px-6 py-3 font-semibold transition hover:bg-indigo-500">
            Create your workspace
          </Link>
        </section>
      </main>
    </div>
  );
}
