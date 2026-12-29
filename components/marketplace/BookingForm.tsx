'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Category = { id: string; name_en: string; name_np: string };
type Item = { id: string; category_id: string; title: string; price_display: string; base_price: number; warranty_days: number };
type Area = { id: string; area_name: string; visit_fee: number };

function toLocalDateTime(date: Date) {
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return adjusted.toISOString().slice(0, 16);
}

export function BookingForm({ categories, items, areas, initialCategoryId }: {
  categories: Category[];
  items: Item[];
  areas: Area[];
  initialCategoryId: string;
}) {
  const router = useRouter();
  const [language, setLanguage] = useState<'en' | 'ne'>('en');
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [itemId, setItemId] = useState(items.find((item) => item.category_id === initialCategoryId)?.id || '');
  const [areaId, setAreaId] = useState(areas[0]?.id || '');
  const [address, setAddress] = useState('');
  const [slot, setSlot] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [hasError, setHasError] = useState(false);
  const filteredItems = items.filter((item) => item.category_id === categoryId);
  const selectedItem = filteredItems.find((item) => item.id === itemId);
  const minDate = toLocalDateTime(new Date(Date.now() + 60 * 60 * 1000));
  const maxDate = toLocalDateTime(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000));
  const t = language === 'en'
    ? {
      category: 'Service category',
      task: 'What needs fixing?',
      estimate: 'Estimated labor',
      visit: 'Area visit fee',
      warranty: 'warranty after completion',
      area: 'Service area',
      address: 'Landmark and full address',
      addressHint: 'Street, neighborhood and a nearby landmark',
      slot: 'Preferred date and time',
      invalidAddress: 'Add a landmark and address (8–500 characters).',
      invalidSelection: 'Choose a service, covered area and a future time.',
      failed: 'Booking could not be placed.',
      placing: 'Placing booking…',
      submit: 'Place booking request',
      pending: 'Your request is created as pending. The final price is confirmed by the service professional before work begins.',
    }
    : {
      category: 'सेवा छान्नुहोस्',
      task: 'के मर्मत गर्नुपर्छ?',
      estimate: 'अनुमानित श्रम शुल्क',
      visit: 'क्षेत्र भ्रमण शुल्क',
      warranty: 'काम पूरा भएपछि वारेन्टी',
      area: 'सेवा क्षेत्र',
      address: 'ठेगाना र नजिकको चिनारी',
      addressHint: 'टोल, सडक र नजिकको चिनिने ठाउँ लेख्नुहोस्',
      slot: 'सेवा चाहिने मिति र समय',
      invalidAddress: 'ठेगाना र नजिकको चिनारी लेख्नुहोस् (८–५०० अक्षर)।',
      invalidSelection: 'सेवा, क्षेत्र र भविष्यको समय छान्नुहोस्।',
      failed: 'बुकिङ अनुरोध पठाउन सकिएन।',
      placing: 'बुकिङ पठाउँदै…',
      submit: 'बुकिङ अनुरोध पठाउनुहोस्',
      pending: 'तपाईंको अनुरोध प्रतीक्षामा रहनेछ। काम सुरु हुनुअघि प्राविधिकले अन्तिम मूल्य पुष्टि गर्नेछन्।',
    };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setHasError(false);
    const selectedTime = new Date(slot);
    if (address.trim().length < 8 || address.trim().length > 500) {
      setHasError(true);
      setMessage(t.invalidAddress);
      return;
    }
    if (!categoryId || !itemId || !areaId || Number.isNaN(selectedTime.getTime()) || selectedTime <= new Date()) {
      setHasError(true);
      setMessage(t.invalidSelection);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/marketplace/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId, itemId, areaId, landmarkAddress: address, preferredSlot: selectedTime.toISOString() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t.failed);
      router.push(`/customer?booked=${encodeURIComponent(result.booking.booking_code)}`);
    } catch (reason) {
      setHasError(true);
      setMessage(reason instanceof Error ? reason.message : t.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="flex justify-end">
        <button type="button" onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')} aria-label="Change language" className="rounded-lg border border-[#113459]/20 px-3 py-2 text-sm font-bold">{language === 'en' ? 'नेपाली' : 'EN'}</button>
      </div>
      <label className={`grid gap-1.5 text-sm font-bold ${language === 'ne' ? 'font-devanagari' : ''}`} htmlFor="booking-category">{t.category}
        <select id="booking-category" required value={categoryId} onChange={(event) => {
          const next = event.target.value;
          setCategoryId(next);
          setItemId(items.find((item) => item.category_id === next)?.id || '');
        }} className="rounded-xl border border-[#113459]/20 bg-white px-3 py-3 font-normal">
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name_en} · {category.name_np}</option>)}
        </select>
      </label>
      <label className={`grid gap-1.5 text-sm font-bold ${language === 'ne' ? 'font-devanagari' : ''}`} htmlFor="booking-item">{t.task}
        <select id="booking-item" required value={itemId} onChange={(event) => setItemId(event.target.value)} className="rounded-xl border border-[#113459]/20 bg-white px-3 py-3 font-normal">
          {filteredItems.map((item) => <option key={item.id} value={item.id}>{item.title} — {item.price_display}</option>)}
        </select>
      </label>
      {selectedItem && <p className={`-mt-3 text-xs text-[#113459]/70 ${language === 'ne' ? 'font-devanagari' : ''}`}>{t.estimate} {selectedItem.price_display} · {t.visit} {areas.find((area) => area.id === areaId)?.visit_fee ?? 300} · {selectedItem.warranty_days}-day {t.warranty}</p>}
      <label className={`grid gap-1.5 text-sm font-bold ${language === 'ne' ? 'font-devanagari' : ''}`} htmlFor="booking-area">{t.area}
        <select id="booking-area" required value={areaId} onChange={(event) => setAreaId(event.target.value)} className="rounded-xl border border-[#113459]/20 bg-white px-3 py-3 font-normal">
          {areas.map((area) => <option key={area.id} value={area.id}>{area.area_name} · visit fee {`Rs. ${Number(area.visit_fee).toLocaleString('en-IN')}`}</option>)}
        </select>
      </label>
      <label className={`grid gap-1.5 text-sm font-bold ${language === 'ne' ? 'font-devanagari' : ''}`} htmlFor="booking-address">{t.address}
        <textarea id="booking-address" required minLength={8} maxLength={500} rows={3} value={address} onChange={(event) => setAddress(event.target.value)} placeholder={t.addressHint} className="rounded-xl border border-[#113459]/20 px-3 py-3 font-normal" />
      </label>
      <label className={`grid gap-1.5 text-sm font-bold ${language === 'ne' ? 'font-devanagari' : ''}`} htmlFor="booking-slot">{t.slot}
        <input id="booking-slot" required type="datetime-local" min={minDate} max={maxDate} value={slot} onChange={(event) => setSlot(event.target.value)} className="rounded-xl border border-[#113459]/20 px-3 py-3 font-normal" />
      </label>
      {message && <p role={hasError ? 'alert' : 'status'} className={`text-sm font-semibold ${hasError ? 'text-red-700' : 'text-[#1B538D]'}`}>{message}</p>}
      <button type="submit" disabled={busy || categories.length === 0 || filteredItems.length === 0 || areas.length === 0} className={`rounded-xl bg-[#B23612] px-4 py-3 font-bold text-white hover:bg-[#962F11] disabled:opacity-60 ${language === 'ne' ? 'font-devanagari' : ''}`}>{busy ? t.placing : t.submit}</button>
      <p className={`text-xs leading-5 text-[#113459]/65 ${language === 'ne' ? 'font-devanagari' : ''}`}>{t.pending}</p>
    </form>
  );
}
