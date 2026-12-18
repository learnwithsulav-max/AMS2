import type { MetadataRoute } from 'next';
import { getAllBlogPosts } from '@/lib/blog';

const baseUrl = 'https://www.sulavs.com.np';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.date,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  return [
    { url: baseUrl, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/insurance`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/govt-services`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/real-estate`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-visa`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/home-care`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/nri-services`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/tech-it`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/brand`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${baseUrl}/brand/templates`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/free-mock`, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/blog`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/agents`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    ...posts,
  ];
}
