export function TriageSkeleton() {
  return (
    <div className="animate-pulse space-y-6 p-6">
      <div className="h-8 bg-slate-800 rounded w-1/3" />
      <div className="h-64 bg-slate-800 rounded-lg" />
      <div className="flex gap-4">
        <div className="h-12 bg-slate-800 rounded w-32" />
        <div className="h-12 bg-slate-800 rounded w-32" />
      </div>
    </div>
  );
}

export function SimulatorSkeleton() {
  return (
    <div className="animate-pulse space-y-6 p-6">
      <div className="h-8 bg-slate-800 rounded w-1/4" />
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 bg-slate-800 rounded-lg" />
        ))}
      </div>
      <div className="h-32 bg-slate-800 rounded-lg" />
    </div>
  );
}

export function QASkeleton() {
  return (
    <div className="animate-pulse space-y-6 p-6">
      <div className="h-8 bg-slate-800 rounded w-1/3" />
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="w-8 h-8 bg-slate-800 rounded-full" />
            <div className="flex-1 h-4 bg-slate-800 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function VoiceTestSkeleton() {
  return (
    <div className="animate-pulse space-y-4 p-6">
      <div className="h-12 bg-slate-800 rounded-lg w-48" />
      <div className="h-24 bg-slate-800 rounded-lg" />
      <div className="h-32 bg-slate-800 rounded-lg" />
    </div>
  );
}

export function GraphSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-96 bg-slate-800 rounded-lg flex items-center justify-center">
        <div className="text-slate-600">Loading graph...</div>
      </div>
    </div>
  );
}
