import { useCounterStore } from './store/counterStore'
import { useHealthQuery } from './features/health/hooks/useHealthQuery'

function App() {
  const count = useCounterStore((state) => state.count)
  const increase = useCounterStore((state) => state.increase)
  const decrease = useCounterStore((state) => state.decrease)
  const reset = useCounterStore((state) => state.reset)
  const healthQuery = useHealthQuery()

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center px-6 py-12">
      <section className="w-full rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-lg backdrop-blur-sm">
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">
          SoulArchive Starter
        </h1>
        <p className="mt-3 text-slate-600">
          Vite + React + TypeScript + Tailwind + Zustand + React Query
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
            <h2 className="text-lg font-semibold text-amber-900">Zustand Counter</h2>
            <p className="mt-2 text-4xl font-bold text-amber-700">{count}</p>
            <div className="mt-4 flex gap-2">
              <button
                className="rounded-lg bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700"
                onClick={decrease}
                type="button"
              >
                -1
              </button>
              <button
                className="rounded-lg bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700"
                onClick={increase}
                type="button"
              >
                +1
              </button>
              <button
                className="rounded-lg border border-amber-600 px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100"
                onClick={reset}
                type="button"
              >
                Reset
              </button>
            </div>
          </article>

          <article className="rounded-2xl border border-sky-100 bg-sky-50 p-5">
            <h2 className="text-lg font-semibold text-sky-900">React Query Health</h2>
            {healthQuery.isPending ? (
              <p className="mt-2 text-sky-700">Loading...</p>
            ) : healthQuery.isError ? (
              <p className="mt-2 text-rose-700">Failed to load</p>
            ) : (
              <div className="mt-2 space-y-1 text-sky-800">
                <p>
                  status: <strong>{healthQuery.data.status}</strong>
                </p>
                <p className="break-all text-sm text-sky-700">
                  {healthQuery.data.timestamp}
                </p>
              </div>
            )}
          </article>
        </div>
      </section>
    </main>
  )
}

export default App
