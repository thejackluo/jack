// A visit has its own shuffled collection. Reuse that order on every redraw so
// going back a page or turning the phone never loses a book.
export function shuffled(items, random = Math.random) {
  const out = items.slice()
  for (let n = out.length - 1; n > 0; n--) {
    const i = Math.floor(random() * (n + 1))
    ;[out[n], out[i]] = [out[i], out[n]]
  }
  return out
}

// A row has a measured footprint. Books in piles share that footprint with
// the object on top. Shelf groups read left to right, starting at the top.
const row = n => ({ kind: 'row', n })
const stack = (n, onTop) => ({ kind: 'stack', n, onTop })
const cover = { kind: 'cover', n: 1 }
const photo = { kind: 'photo' },
  portrait = { kind: 'portrait' },
  plant = { kind: 'plant' }
const deck = { kind: 'deck' },
  tv = { kind: 'tv' },
  record = { kind: 'record' },
  letter = { kind: 'letter' }
const wide = [
  [
    [plant, cover, row(5), cover, deck, tv],
    [portrait, row(6), stack(4, 'pile'), record, row(4), photo],
    [record, cover, row(5), stack(3, 'photo'), letter, record],
  ],
  [
    [tv, row(4), photo, stack(4, 'letter'), record, plant],
    [deck, record, row(7), cover, row(3), portrait],
    [row(5), cover, stack(4, 'pile'), record, photo, cover],
  ],
  [
    [deck, record, stack(3, 'pile'), row(6), plant, cover],
    [row(4), portrait, letter, tv, cover, row(6)],
    [stack(4, 'photo'), row(4), record, cover, photo, record],
  ],
]
const compact = [
  [
    [plant, cover, row(5), cover],
    [deck, portrait, tv],
    [photo, stack(3, 'letter'), record],
  ],
  [
    [record, plant, tv],
    [row(5), stack(4, 'pile'), portrait],
    [cover, deck, record],
  ],
  [
    [deck, photo, plant],
    [tv, row(6), record],
    [portrait, cover, stack(3, 'letter')],
  ],
  [
    [row(4), portrait, tv],
    [record, stack(4, 'letter'), cover],
    [deck, photo, cover],
  ],
  [
    [plant, deck, record],
    [stack(3, 'photo'), row(5), cover],
    [tv, letter, cover],
  ],
]

export function planShelves(list, random = Math.random) {
  const mix = items => shuffled(items, random)
  const books = mix(list('books')).map(o => Number(o.id.slice(1)))
  const letters = mix(list('letters'))
  const photos = list('photos')
  const portraits = mix(photos.filter(o => o.id.startsWith('pA')))
  const prints = mix(photos.filter(o => o.id.startsWith('pB')))
  const music = list('music')
  const originals = mix(music.filter(o => o.original))
  const years = mix([2024, 2025, 2026]).map(year =>
    mix(music.filter(o => !o.original && o.year === year))
  )
  const pick = (a, i) => a[i % a.length]
  const otherRecords = mix(music.filter(o => !o.original))
  const fromYear = i =>
    pick(years[i % years.length], Math.floor(i / years.length)) || pick(otherRecords, i)
  const between = (a, b) => a + random() * (b - a)
  const sign = () => (random() < 0.5 ? -1 : 1)

  function plan(mobile) {
    const capacity = mobile ? 10 : 30,
      templates = mix(mobile ? compact : wide)
    const width = mobile ? 6.26 : 12.55
    const sizes = mobile
      ? {
          plant: 1.53,
          cover: 1.37,
          photo: 1.53,
          portrait: 1.56,
          deck: 2.38,
          tv: 2.14,
          record: 1.93,
          letter: 1.72,
          stack: 1.91,
        }
      : {
          plant: 1.91,
          cover: 1.48,
          photo: 1.62,
          portrait: 1.68,
          deck: 2.94,
          tv: 2.56,
          record: 2.17,
          letter: 1.87,
          stack: 2.02,
        }
    // On phones a second pass through a template gets a different silhouette.
    const flips = mix([0, 1, 2, 3, 4, 5, 6, 7])
    let recordIndex = 0,
      letterIndex = 0,
      printIndex = 0,
      originalIndex = 0
    return Array.from({ length: Math.ceil(books.length / capacity) }, (_, page) => {
      const slots = books.slice(page * capacity, (page + 1) * capacity)
      const flip = (flips[page % templates.length] + Math.floor(page / templates.length)) % 8
      let firstRecord = true
      const template = pick(templates, page)
      // Shorten one spine group on the last page, leaving the other objects in place.
      let missing = capacity - slots.length
      const tiers = template.map((tier, t) => {
        const side = flip & (1 << t) ? [...tier].reverse() : tier
        return side
          .map(({ kind, n = 0, onTop }) => {
            if (kind === 'row' && missing) {
              const trim = Math.min(n - 1, missing)
              n -= trim
              missing -= trim
            }
            const ids = slots.splice(0, n)
            if (n && !ids.length) return null
            const item = {
              kind,
              ids,
              onTop,
              width: sizes[kind],
              angle: between(-0.14, 0.34),
              z: between(0.19, 0.65),
            }
            if (kind === 'row') {
              const tilt = sign() * between(0.08, 0.205)
              item.volumes = ids.map((id, i) => {
                const lean = i === (tilt < 0 ? 0 : ids.length - 1) ? tilt : 0
                const h = between(1.68, 2.13),
                  d = between(0.215, 0.313)
                return {
                  id,
                  lean,
                  h,
                  d,
                  z: between(-0.04, 0.29),
                  width: d + Math.abs(Math.sin(lean)) * h + 0.018,
                }
              })
              item.width = item.volumes.reduce((sum, v) => sum + v.width, 0)
            }
            if (kind === 'stack') {
              item.z = between(0.02, 0.3)
              item.volumes = ids.map((id, i) => ({
                id,
                angle: between(-0.12, 0.12),
                dx: between(-0.052, 0.052),
                dz: between(-0.063, 0.063),
                thickness: between(0.235, 0.296),
              }))
            }
            if (kind === 'portrait') item.photo = pick(portraits, page)
            if (kind === 'photo' || onTop === 'photo') item.photo = pick(prints, printIndex++)
            if (kind === 'letter' || onTop === 'letter' || onTop === 'pile')
              item.letter = pick(letters, letterIndex++)
            if (kind === 'record') {
              // Pair one of Jack's records with selections from different listening years.
              item.album =
                firstRecord && (!mobile || page % 2 === 0)
                  ? pick(originals, originalIndex++)
                  : fromYear(recordIndex++)
              firstRecord = false
              item.extend = between(0.16, 0.3) * sign()
            }
            return item
          })
          .filter(Boolean)
      })
      for (const tier of tiers) {
        const total = tier.reduce((sum, o) => sum + o.width, 0)
        // Compress only the runs of spines to reserve a gap around every object.
        const rows = tier.filter(o => o.kind === 'row')
        const rowWidth = rows.reduce((sum, o) => sum + o.width, 0)
        const reserve = 0.075 * (tier.length - 1)
        if (total + reserve > width && rowWidth) {
          const scale = 1 - (total + reserve - width) / rowWidth
          for (const o of rows) {
            o.width *= scale
            for (const v of o.volumes) {
              v.d *= scale
              v.lean = Math.asin(Math.sin(v.lean) * scale)
              v.width *= scale
            }
          }
        }
        const free = width - tier.reduce((s, o) => s + o.width, 0)
        const weights = Array.from({ length: tier.length + 1 }, () => between(0.35, 1.65))
        const totalWeight = weights.reduce((sum, w) => sum + w, 0)
        const gap = i => (weights[i] * free) / totalWeight
        let x = -width / 2 + gap(0)
        tier.forEach((o, i) => {
          o.x = x + o.width / 2
          x += o.width + gap(i + 1)
        })
      }
      return tiers
    })
  }
  return { desktop: plan(false), mobile: plan(true) }
}
