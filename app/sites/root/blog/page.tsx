import type { Metadata } from 'next';
import { getAllBlogPosts } from '@/lib/blog';
import { BlogIndexClient } from '@/components/blog/BlogIndexClient';

export const metadata: Metadata = {
  title: 'Insurance Blog & Daily Brief | Learn With Sulav',
  description: 'Daily bilingual (English & Nepali) Nepal Insurance Authority updates, agent growth tips, and licensing exam preparation guides.',
  alternates: { canonical: '/blog' },
};

export default function BlogPage() {
  const posts = getAllBlogPosts();
  return <BlogIndexClient posts={posts} />;
}
