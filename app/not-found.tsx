import Link from 'next/link';
import { SulavSMark } from '@/components/brand/SulavSLogo';

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center bg-[#F4F7FA] px-4 text-[#113459]">
      <div className="max-w-lg text-center">
        <SulavSMark className="mx-auto h-16 w-16" />
        <p className="mt-5 text-sm font-bold text-[#1B538D]">404 · पृष्ठ फेला परेन</p>
        <h1 className="mt-2 text-3xl font-extrabold">This page is not available.</h1>
        <p className="mt-3 leading-7 text-[#113459]/75">यो पृष्ठ उपलब्ध छैन। प्रमुख पृष्ठबाट सेवा खोज्नुहोस् वा मुख्य SulavS पृष्ठमा फर्कनुहोस्।</p>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-[#E65124] px-5 py-3 font-bold text-white">SulavS होम / Home</Link>
      </div>
    </main>
  );
}
