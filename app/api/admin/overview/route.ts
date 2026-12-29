import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { admin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

const MARKETPLACE_TABLES = [
  'service_categories',
  'service_items',
  'service_areas',
  'vendor_profiles',
  'bookings',
  'wallet_transactions',
] as const;

type MarketplaceTable = (typeof MARKETPLACE_TABLES)[number];

async function exactCount(table: MarketplaceTable, filters: { column: string; value: string | boolean }[] = []) {
  let query = admin.from(table).select('*', { count: 'exact', head: true });
  for (const filter of filters) query = query.eq(filter.column, filter.value);
  const { count, error } = await query;
  if (error) {
    console.error(`Admin overview count failed for ${table}:`, error.message);
    return { count: null, available: false };
  }
  if (count === null) {
    console.error(`Admin overview count returned no exact count for ${table}`);
    return { count: null, available: false };
  }
  return { count, available: true };
}

export async function GET(request: Request) {
  const { response } = await requireAdmin(request);
  if (response) return response;

  const [counts, categoryResult, areaResult, onlineVendors, pendingKyc, pendingBookings, assignedBookings, inProgressBookings, completedBookings, pendingTopups] = await Promise.all([
    Promise.all(MARKETPLACE_TABLES.map(async (table) => [table, await exactCount(table)] as const)),
    admin.from('service_categories').select('id,slug,name_en,status').order('sort_order', { ascending: true }),
    admin.from('service_areas').select('id,area_name,zone,is_active').order('sort_order', { ascending: true }),
    exactCount('vendor_profiles', [{ column: 'is_online', value: true }]),
    exactCount('vendor_profiles', [{ column: 'kyc_status', value: 'PENDING' }]),
    exactCount('bookings', [{ column: 'status', value: 'PENDING' }]),
    exactCount('bookings', [{ column: 'status', value: 'ASSIGNED' }]),
    exactCount('bookings', [{ column: 'status', value: 'IN_PROGRESS' }]),
    exactCount('bookings', [{ column: 'status', value: 'COMPLETED' }]),
    exactCount('wallet_transactions', [
      { column: 'type', value: 'CREDIT_TOPUP' },
      { column: 'status', value: 'PENDING' },
    ]),
  ]);
  const sources: Record<string, { count: number | null; available: boolean }> = Object.fromEntries(counts);
  sources.online_vendors = onlineVendors;
  sources.pending_kyc = pendingKyc;
  sources.pending_bookings = pendingBookings;
  sources.assigned_bookings = assignedBookings;
  sources.in_progress_bookings = inProgressBookings;
  sources.completed_bookings = completedBookings;
  sources.pending_topups = pendingTopups;

  let categories: {
    slug: string;
    name_en: string;
    status: string;
    bookings: number | null;
  }[] | null = null;
  if (categoryResult.error) {
    console.error('Admin overview category catalog failed:', categoryResult.error.message);
    sources.service_categories = { count: null, available: false };
  } else {
    const records = categoryResult.data || [];
    const categoryBookings = await Promise.all(records.map((category) =>
      exactCount('bookings', [{ column: 'category_id', value: category.id }]),
    ));
    categories = records.map((category, index) => ({
      slug: category.slug,
      name_en: category.name_en,
      status: category.status,
      bookings: categoryBookings[index].count,
    }));
  }

  let areas: { area_name: string; zone: string; is_active: boolean; bookings: number | null }[] | null = null;
  if (areaResult.error) {
    console.error('Admin overview service-area catalog failed:', areaResult.error.message);
    sources.service_areas = { count: null, available: false };
  } else {
    const records = areaResult.data || [];
    const areaBookings = await Promise.all(records.map((area) =>
      exactCount('bookings', [{ column: 'area_id', value: area.id }]),
    ));
    areas = records.map((area, index) => ({
      area_name: area.area_name,
      zone: area.zone,
      is_active: area.is_active,
      bookings: areaBookings[index].count,
    }));
  }

  return NextResponse.json({ sources, categories, areas });
}
