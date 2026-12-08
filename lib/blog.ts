import 'server-only';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type BlogCategory =
  | 'NIA Updates'
  | 'Agent Growth'
  | 'Exam Prep'
  | 'Life & Non-Life';

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogLocaleContent {
  headline: string;
  excerpt: string;
  body: string[];
  actionTip: string;
  faqs: BlogFaq[];
}

export interface BlogPost {
  slug: string;
  date: string;
  nepaliDate: string;
  category: BlogCategory;
  coverImage?: string;
  en: BlogLocaleContent;
  ne: BlogLocaleContent;
}

const CATEGORY_COVER_MAP: Record<BlogCategory, string> = {
  'NIA Updates': '/blog/nia-updates.png',
  'Agent Growth': '/blog/agent-growth.png',
  'Exam Prep': '/blog/exam-prep.png',
  'Life & Non-Life': '/blog/life-nonlife.png',
};

export function resolvePostCoverImage(category: BlogCategory, explicit?: string): string {
  return explicit || CATEGORY_COVER_MAP[category] || '/blog/nia-updates.png';
}

const POSTS_DIR = join(process.cwd(), 'content', 'posts');

export function getAllBlogPosts(): BlogPost[] {
  if (!existsSync(POSTS_DIR)) return [];
  const files = readdirSync(POSTS_DIR).filter((f) => f.endsWith('.json'));
  const posts: BlogPost[] = [];
  for (const file of files) {
    try {
      const raw = readFileSync(join(POSTS_DIR, file), 'utf8');
      const parsed = JSON.parse(raw) as BlogPost;
      if (parsed?.slug && parsed?.en?.headline && parsed?.ne?.headline) {
        posts.push({
          ...parsed,
          coverImage: resolvePostCoverImage(parsed.category, parsed.coverImage),
        });
      }
    } catch {
      // Skip malformed post files gracefully
    }
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return getAllBlogPosts().find((p) => p.slug === slug);
}
