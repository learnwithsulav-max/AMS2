import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

type BookingRequest = {
  categoryId?: unknown;
  itemId?: unknown;
  areaId?: unknown;
  landmarkAddress?: unknown;
  preferredSlot?: unknown;
};

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Sign in to book a service.' }, { status: 401 });

  const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (profileError || profile?.role !== 'CUSTOMER') return NextResponse.json({ error: 'Customer marketplace access is required.' }, { status: 403 });

  let body: BookingRequest;
  try {
    body = await request.json() as BookingRequest;
  } catch {
    return NextResponse.json({ error: 'Invalid booking details.' }, { status: 400 });
  }
  const address = typeof body.landmarkAddress === 'string' ? body.landmarkAddress.trim() : '';
  const preferredSlot = typeof body.preferredSlot === 'string' ? body.preferredSlot : '';
  const scheduledAt = new Date(preferredSlot);
  if (!isUuid(body.categoryId) || !isUuid(body.itemId) || !isUuid(body.areaId)) {
    return NextResponse.json({ error: 'Choose a service, task and covered area.' }, { status: 400 });
  }
  if (address.length < 8 || address.length > 500) {
    return NextResponse.json({ error: 'Add a landmark and address (8–500 characters).' }, { status: 400 });
  }
  if (!preferredSlot || Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date() || scheduledAt.getTime() > Date.now() + 90 * 24 * 60 * 60 * 1000) {
    return NextResponse.json({ error: 'Choose a time within the next 90 days.' }, { status: 400 });
  }

  const [{ data: category }, { data: item }, { data: area }] = await Promise.all([
    supabase.from('service_categories').select('id').eq('id', body.categoryId).eq('status', 'ACTIVE').maybeSingle(),
    supabase.from('service_items').select('id,category_id,base_price,is_active').eq('id', body.itemId).maybeSingle(),
    supabase.from('service_areas').select('id').eq('id', body.areaId).eq('is_active', true).maybeSingle(),
  ]);
  if (!category || !item || !item.is_active || item.category_id !== category.id || !area) {
    return NextResponse.json({ error: 'That service option is no longer available. Refresh and choose again.' }, { status: 400 });
  }

  const bookingCode = `SS-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const { data: booking, error } = await supabase.from('bookings').insert({
    booking_code: bookingCode,
    customer_id: user.id,
    category_id: category.id,
    service_item_id: item.id,
    area_id: area.id,
    landmark_address: address,
    preferred_slot: scheduledAt.toISOString(),
    estimated_labor_cost: item.base_price,
    status: 'PENDING',
    vendor_id: null,
    final_labor_cost: null,
    commission_amount: null,
    warranty_expires_at: null,
  }).select('id,booking_code').single();

  if (error || !booking) {
    console.error('Marketplace booking insert failed:', error?.message);
    return NextResponse.json({ error: 'We could not place the booking. Please retry in a moment.' }, { status: 400 });
  }
  return NextResponse.json({ booking }, { status: 201 });
}
