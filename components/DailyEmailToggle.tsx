'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function DailyEmailToggle({ className }: { className?: string }) {
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setEnabled(data.user?.user_metadata?.daily_updates_opt_in !== false);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function toggle(next: boolean) {
    setSaving(true);
    setStatusMsg('');
    const previous = enabled;
    setEnabled(next);
    const { error } = await supabase.auth.updateUser({
      data: { daily_updates_opt_in: next },
    });
    setSaving(false);
    if (error) {
      setEnabled(previous);
      setStatusMsg('Could not update email preference. Please try again.');
      return;
    }
    setStatusMsg(
      next
        ? 'Daily insurance updates & news emails turned ON.'
        : 'Daily insurance updates & news emails turned OFF.'
    );
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900">
            Daily Insurance Updates &amp; News (Email)
          </p>
          <p className="text-xs text-slate-600">
            Receive daily Thought of the Day &amp; Nepal insurance news digest in your inbox.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          disabled={loading || saving}
          onClick={() => void toggle(!enabled)}
          className={`inline-flex min-w-[72px] items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer disabled:opacity-50 ${
            enabled
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-slate-300 text-slate-800 hover:bg-slate-400'
          }`}
        >
          {saving ? 'Saving...' : enabled ? 'ON' : 'OFF'}
        </button>
      </div>
      {statusMsg && (
        <p className="mt-1.5 text-xs font-medium text-[#0A4F8A]" role="status">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
