function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Application Header */}
      <header className="border-b border-slate-800 px-8 py-5">

        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <h1 className="text-2xl font-bold tracking-tight">
            StackAtlas
          </h1>

          <span className="rounded-full bg-indigo-500/10 px-4 py-2 text-sm text-indigo-400">
            Developer Platform
          </span>

        </div>

      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-8 py-16">

        <section className="max-w-2xl">

          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-indigo-400">
            Your development workspace
          </p>

          <h2 className="text-5xl font-bold leading-tight">
            Everything your team needs to build better software.
          </h2>

          <p className="mt-6 text-lg leading-8 text-slate-400">
            Manage organizations, projects, teams, repositories
            and development services from one platform.
          </p>

          <button className="mt-8 rounded-lg bg-indigo-600 px-6 py-3 font-semibold transition hover:bg-indigo-500">
            Get Started
          </button>

        </section>

      </main>

    </div>
  )
}

export default App