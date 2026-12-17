import { getCollection, type CollectionEntry } from 'astro:content'
import { calculateReadingTime } from './reading-time'

const drafts = new Set(['three-weeks-in-a-hacker-house', 'jack', 'luo'])

export function published(entry: CollectionEntry<'blogs'>) {
  return !drafts.has(entry.slug)
}

// The journal index needs only metadata. The article routes render the Markdown.
export async function journalIndex() {
  const posts = await getCollection('blogs', published)
  return posts
    .sort(
      (a, b) =>
        b.data.publishDate.getTime() - a.data.publishDate.getTime() || a.slug.localeCompare(b.slug),
    )
    .map(({ slug, data, body }, index) => ({
      slug,
      href: '/writing/' + slug + '/',
      title: data.title,
      number: String(index + 1).padStart(2, '0'),
      tags: data.tags,
      excerpt: data.excerpt,
      date: data.publishDate.toISOString().slice(0, 10),
      label: data.publishDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      }),
      minutes: data.readingMinutes ?? calculateReadingTime(body),
    }))
}

export const topic = (tag: string) => (tag === 'ai' ? 'AI' : tag.charAt(0).toUpperCase() + tag.slice(1))
