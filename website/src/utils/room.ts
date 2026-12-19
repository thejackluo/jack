import { getCollection } from 'astro:content'
import covers from '../data/project-covers.json'

// The order on the shelf is hand-picked. New Markdown entries automatically join it.
export async function getRoomProjects() {
  const entries = await getCollection('projects')
  const order = Object.keys(covers)
  const rank = (slug: string) => (order.includes(slug) ? order.indexOf(slug) : order.length)
  return entries
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .map(({ slug: id, data }) => {
      const print = Object.hasOwn(covers, id) ? covers[id as keyof typeof covers] : undefined
      const image = data.gallery[0]?.src ?? data.video?.poster ?? '/favicon.svg'
      return {
        id,
        title: data.title,
        year: data.startDate.getUTCFullYear(),
        role: data.role.replaceAll(' — ', ' · '),
        stack: data.tech,
        image,
        thumb: print ? '/media/' + id + '.webp' : image,
        links: data.links.map(({ label, url }) => [label, url]),
        short: print?.short ?? data.title,
        hook: print?.hook ?? data.summary,
        body: print?.body ?? data.description,
        color: print?.color ?? '#762445',
      }
    })
}
export type RoomProject = Awaited<ReturnType<typeof getRoomProjects>>[number]
