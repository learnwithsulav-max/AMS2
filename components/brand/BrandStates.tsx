import { SulavSMark } from './SulavSLogo';

export function BrandLoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="grid min-h-64 place-items-center text-[#113459]" role="status" aria-live="polite">
      <div className="text-center">
        <SulavSMark className="mx-auto h-12 w-12 animate-pulse" />
        <p className="mt-3 text-sm font-bold">{label}</p>
      </div>
    </div>
  );
}

export function BrandEmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#113459]/15 bg-white p-8 text-center">
      <SulavSMark className="mx-auto h-14 w-14 opacity-80" />
      <h2 className="mt-4 text-xl font-extrabold text-[#113459]">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#113459]/75">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
