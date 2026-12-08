import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllBlogPosts, getBlogPostBySlug } from '@/lib/blog';
import { BlogPostClient } from '@/components/blog/BlogPostClient';

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: 'Article Not Found | Learn With Sulav' };
  return {
    title: `${post.en.headline} | Learn With Sulav`,
    description: post.en.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.en.headline,
      description: post.en.excerpt,
      images: [{ url: `/api/blog-poster?slug=${post.slug}&lang=en`, width: 1200, height: 900 }],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();
  return <BlogPostClient post={post} />;
}
