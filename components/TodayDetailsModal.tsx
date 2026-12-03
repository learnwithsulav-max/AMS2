'use client';

import { useEffect, useState } from 'react';
import { getTodayGreeting, getTodayPanchanga, toNepaliNumber } from '@/lib/nepali-date';
import { useI18n } from '@/lib/i18n';

function weatherLabel(code: number, lang: 'en' | 'ne'): string {
  if (code === 0) return lang === 'ne' ? 'सफा आकाश' : 'Clear sky';
  if (code <= 3) return lang === 'ne' ? 'आंशिक बादल' : 'Partly cloudy';
  if (code <= 48) return lang === 'ne' ? 'कुहिरो / हुस्सु' : 'Foggy';
  if (code <= 67) return lang === 'ne' ? 'वर्षा' : 'Rain';
  if (code <= 82) return lang === 'ne' ? 'हल्का वर्षा' : 'Showers';
  return lang === 'ne' ? 'बदली' : 'Cloudy';
}

export function TodayDetailsModal({ onClose }: { onClose: () => void }) {
  const { lang } = useI18n();
  const [now, setNow] = useState<Date>(() => new Date());
  const [weather, setWeather] = useState<{ temp: number; label: string } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=27.7172&longitude=85.3240&current=temperature_2m,weather_code&timezone=Asia%2FKathmandu',
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.current) return;
        const temp = Math.round(Number(data.current.temperature_2m));
        const code = Number(data.current.weather_code ?? 1);
        if (!Number.isNaN(temp)) {
          setWeather({ temp, label: weatherLabel(code, lang) });
        }
      })
      .catch(() => {
        // Weather is optional enhancement; fail silently
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [lang]);

  const panchanga = getTodayPanchanga(now);
  const greeting = getTodayGreeting(now);
  const nepalTimeStr = now.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ne' ? 'आजको दिन र पञ्चाङ्ग विवरण' : "Today's Nepali Calendar & Panchanga Details"}
      onClick={onClose}
    >
      <div
        className="my-6 w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hamro Patro-inspired Header */}
        <div className="bg-gradient-to-r from-[#0A4F8A] via-[#0d5fa6] to-[#134e85] px-6 py-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-100">
                <span className="rounded bg-white/15 px-2 py-0.5">{panchanga.nepalSambatNe}</span>
                <span>•</span>
                <span>{panchanga.adFormatted}</span>
                <span>•</span>
                <span>NST {nepalTimeStr}</span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {toNepaliNumber(panchanga.bs.day)} {panchanga.bs.monthNameNe} {toNepaliNumber(panchanga.bs.year)}, {panchanga.bs.dayNameNe}
              </h2>
              <p className="mt-1 text-sm font-medium text-orange-200">
                {panchanga.tithiFullNe} · {panchanga.nakshatraNe} नक्षत्र
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-white/15 px-2.5 py-1 text-lg font-bold text-white transition hover:bg-white/25"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 font-semibold">
              🌤️ {weather ? `${toNepaliNumber(weather.temp)}°C · ${weather.label} (काठमाडौँ)` : 'काठमाडौँ, नेपाल'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F15A24] px-3 py-1 font-bold text-white">
              {greeting.badge}
            </span>
          </div>
        </div>

        <div className="grid gap-5 p-6">
          {/* Today's Parva / Special Observance */}
          {panchanga.parvaList.length > 0 && (
            <div className="rounded-xl border border-orange-200 bg-orange-50/80 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wide text-[#F15A24]">
                {lang === 'ne' ? 'आजको पर्व / विशेष दिवस' : "Today's Parva / Observance"}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {panchanga.parvaList.map((parva) => (
                  <span
                    key={parva}
                    className="inline-flex items-center rounded-lg bg-white px-3 py-1 text-sm font-bold text-slate-900 shadow-xs ring-1 ring-orange-200"
                  >
                    🎉 {parva}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Panchanga Grid */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {lang === 'ne' ? 'आजको पञ्चाङ्ग (Panchanga)' : "Today's Panchanga"}
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[
                { label: 'तिथि / पक्ष', value: `${panchanga.tithiNe} (${panchanga.pakshaNe})` },
                { label: 'नक्षत्र', value: panchanga.nakshatraNe },
                { label: 'योग / करण', value: `${panchanga.yogaNe} · ${panchanga.karanaNe}` },
                { label: 'सूर्योदय (Sunrise)', value: panchanga.sunrise },
                { label: 'सूर्यास्त (Sunset)', value: panchanga.sunset },
                { label: 'राहु काल', value: panchanga.rahuKaal },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold text-slate-500">{item.label}</p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Din Phal & Shubha Bela */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <p className="text-xs font-bold text-emerald-800">शुभ समय / दिन फल (Sait & Din Phal)</p>
              <p className="mt-1 text-sm font-bold text-emerald-950">{panchanga.shubhaBela}</p>
              <p className="mt-0.5 text-xs text-emerald-800">{panchanga.dinPhal}</p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <p className="text-xs font-bold text-[#0A4F8A]">आजको बीमा सन्देश (Agent Motivation)</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{greeting.message}</p>
            </div>
          </div>

          {/* Upcoming Events */}
          {panchanga.upcomingEvents.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {lang === 'ne' ? 'आगामी पर्व र दिवसहरू' : 'Upcoming Events'}
              </h3>
              <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {panchanga.upcomingEvents.map((ev) => (
                  <div key={`${ev.bsDateNe}-${ev.title}`} className="flex items-center justify-between gap-3 px-3.5 py-2 text-sm">
                    <span className="font-semibold text-slate-800">{ev.title}</span>
                    <span className="shrink-0 text-xs font-medium text-slate-500">
                      {ev.bsDateNe} ({ev.adDate})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

