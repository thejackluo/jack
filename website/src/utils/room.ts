import { getCollection } from 'astro:content'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import covers from '../data/project-covers.json'
import { tracks } from '../data/room.json'

// A new recording, roll or engraving should invalidate the whole set, including
// Safari's cached byte ranges. Keep the public paths stable for shared links.
export const recordings = tracks.map(track => {
  const { id } = track
  if (id === '013') return { ...track, version: '' }
  const hash = createHash('sha256')
  const add = (file: string) => hash.update(readFileSync('public/assets/audio/' + file))
  if (track.take) add('originals/' + track.take + '.mp3')
  else {
    if (!track.cloud) add(id + '.mp3')
    add('rolls/' + id + '.json')
  }
  if (track.score || track.transcription) add('scores/' + id + '.svg')
  return { ...track, version: hash.digest('hex').slice(0, 12) }
})

// The original Projects page had its own ordering, independent of the home page's featured flag.
const major = new Set(['agent-school', 'rolo', 'weave', 'magk-excel', 'efficore', 'arkos'])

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
        major: major.has(id),
        category: data.category,
        youtube: data.youtube,
        video: data.video?.src,
        year: data.startDate.getUTCFullYear(),
        role: data.role.replaceAll(' — ', ' · '),
        stack: data.tech,
        image,
        imageAlt: data.gallery[0]?.alt || data.title + ' screenshot',
        thumb: print && !('useGallery' in print && print.useGallery) ? '/media/' + id + '.webp' : image,
        links: data.links.map(({ label, url }) => [label, url]),
        short: print?.short ?? data.title,
        hook: print?.hook ?? data.summary,
        body: print?.body ?? data.description,
        how: print?.how,
        color: print?.color ?? '#762445',
      }
    })
}
export type RoomProject = Awaited<ReturnType<typeof getRoomProjects>>[number]
