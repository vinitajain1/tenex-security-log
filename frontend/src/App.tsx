import { useEffect, useState } from 'react';

type HealthResponse = {
  service: string;
  status: string;
};

const defaultHealth: HealthResponse = {
  service: 'tenex-security-log-api',
  status: 'checking',
};

function App() {
  const [health, setHealth] = useState<HealthResponse>(defaultHealth);

  useEffect(() => {
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Health check failed with ${response.status}`);
        }

        return response.json() as Promise<HealthResponse>;
      })
      .then(setHealth)
      .catch(() => {
        setHealth({
          ...defaultHealth,
          status: 'offline',
        });
      });
  }, []);

  const isOnline = health.status === 'ok';

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-6 py-12">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">
          Tenex Security Log
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">
          Security event intake, review, and response tracking.
        </h1>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <StatusTile label="Frontend" value="React + TypeScript" state="ready" />
          <StatusTile label="Backend" value={health.service} state={health.status} />
          <StatusTile label="Processing" value="In-memory" state="stateless" />
        </div>
        <div className="mt-8 rounded-lg border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center gap-3">
            <span
              className={`h-3 w-3 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-amber-400'}`}
            />
            <p className="text-sm text-slate-300">
              API status: <span className="font-medium text-slate-100">{health.status}</span>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

function StatusTile({
  label,
  value,
  state,
}: {
  label: string;
  value: string;
  state: string;
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-lg font-semibold text-slate-50">{value}</p>
      <p className="mt-3 text-xs uppercase tracking-wide text-cyan-300">{state}</p>
    </div>
  );
}

export default App;
