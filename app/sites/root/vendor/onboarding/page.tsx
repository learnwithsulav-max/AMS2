import type { Metadata } from 'next';
import Link from 'next/link';
import { MarketplaceLogin } from '@/components/marketplace/MarketplaceLogin';

export const metadata: Metadata = {
  title: 'Join as a Technician | SulavS',
  description: 'Register as a SulavS home-service professional in the Bhairahawa–Butwal corridor.',
};

export default function VendorOnboardingPage() {
  return (
    <main className="min-h-screen bg-[#F4F7FA] px-4 py-8 text-[#113459]">
      <div className="mx-auto max-w-5xl">
        <Link href="/home-services" className="text-sm font-bold text-[#1B538D] underline">← Home services</Link>
        <div className="mt-5 grid gap-8 md:grid-cols-[1fr_420px] md:items-start">
          <section className="rounded-3xl bg-[#113459] p-6 text-white sm:p-8">
            <p className="text-sm font-bold uppercase tracking-wide text-orange-200">SulavS service partners</p>
            <h1 className="mt-3 text-3xl font-extrabold">Join as a technician</h1>
            <p className="mt-4 leading-7 text-white/85">Create your account to start onboarding for home-service work around Bhairahawa, Tilottama and Butwal.</p>
            <ul className="mt-6 grid gap-3 text-sm text-white/90">
              <li>• Your account starts with KYC review pending.</li>
              <li>• Job acceptance stays disabled until SulavS approves your verification.</li>
              <li>• After registration, contact info@sulavs.com.np to submit citizenship verification documents.</li>
            </ul>
          </section>
          <MarketplaceLogin initialRole="VENDOR" initialAction="register" />
        </div>
      </div>
    </main>
  );
}
