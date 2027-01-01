import { withProfiles, portraits } from './codex-profiles.mjs'
import { kinds, statuses, article, seed } from './codex-seed.mjs'
import { validate, indexStory, unique, tasks, contextFor } from './codex-model.mjs'
import { styles } from './codex-style.mjs'
const esc = x =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const button = (act, label, value = '', cls = '') =>
  `<button type="button" class="${cls}" data-do="${act}" data-v="${esc(value)}">${esc(label)}</button>`
const options = (items, chosen) =>
  items
    .map(item => {
      const [key, label] = Array.isArray(item) ? item : [item, item]
      return `<option value="${esc(key)}" ${key === chosen ? 'selected' : ''}>${esc(label)}</option>`
    })
    .join('')
const select = (name, label, items, value) =>
  `<select name="${name}" aria-label="${esc(label)}">${options(items, value)}</select>`
const hint = s => `<p class="muted">${esc(s)}</p>`
const csv = text => unique(text.split(',').map(s => s.trim()))
const download = (name, text) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
export function openCodex({
  book,
  lines,
  guide,
  cards,
  art,
  chapter,
  selection = '',
  data,
  save,
  jump,
  ask,
  initialRows,
}) {
  let rows = data.rows ?? initialRows ?? seed(guide, cards)
  if (!validate(rows)) throw Error('This Codex needs a compatible backup. Nothing was changed.')
  const upgraded = withProfiles(rows)
  if (validate(upgraded)) rows = upgraded
  let revision = data.revision || 0,
    index = indexStory(rows, book, lines),
    dirty = false,
    saving = false
  let tab = 'Articles',
    id = rows.find(a => a.id === 'r')?.id || rows[0].id,
    query = '',
    category = '',
    scope = '',
    browse = matchMedia('(max-width:760px)').matches
  let chronological = false,
    person = '',
    matrixKind = 'Character',
    editing = null,
    formDirty = false,
    history = [],
    lookAt = ''
  let task = 'Analyze',
    question = '',
    answer = '',
    full = true,
    ideas = false,
    through = selection ? chapter : book.at(-1).id,
    pins = [],
    includeSelection = !!selection,
    working = false
  let device = false,
    fromStudio = false
  const host = document.createElement('div')
  document.body.append(host)
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>${styles}</style><dialog aria-label="Author Codex"><header></header><nav></nav><div id="msg" role="status"></div><main></main></dialog>`
  const $ = q => root.querySelector(q),
    all = q => [...root.querySelectorAll(q)]
  const dlg = $('dialog'),
    main = $('main')
  const tell = message => ($('#msg').textContent = message)
  const types = Object.keys(kinds)
  const current = () => index.byId.get(id)
  const sections = book.map(c => [c.id, c.id + ' · ' + c.title])
  const sorted = () => [...rows].sort((a, b) => a.title.localeCompare(b.title))
  const link = a => button('open', a.title, a.id, 'chip')
  const sectionButtons = a =>
    book
      .filter(c => index.chapterIds(a).includes(c.id))
      .map(c => button('look', c.id, c.id, 'chip ' + (lookAt === c.id ? 'selected' : '')))
      .join('')
  const image = (a, cls) =>
    a.art && guide.some(x => x[3] === a.art)
      ? `<img class="${cls}" src="${esc(art(a.art))}" alt="" loading="lazy">`
      : ''
  const nav = () => {
    $('header').innerHTML =
      `<div class="identity"><strong>Codex</strong><small class="desktop">Limbinal &nbsp; / &nbsp; Last Orders</small></div><div class="bar"><small>${saving ? 'Saving…' : formDirty ? 'Editing' : dirty ? 'Unsaved' : revision ? 'Saved · v' + revision : 'Private'}</small><button class="save" data-do="save" ${saving ? 'disabled' : ''}>Save Codex</button>${button('exit', 'Manuscript')}</div>`
    $('nav').innerHTML = [
      'Articles',
      'Overview',
      'Timeline',
      'Threads',
      'Review',
      'Studio',
      'Backup',
    ]
      .map(x =>
        button(
          'nav',
          x === 'Review' && index.issues.length ? 'Review · ' + index.issues.length : x,
          x,
          (tab === x ? 'on ' : '') + (x === 'Backup' ? 'push' : '')
        )
      )
      .join('')
  }
  const title = (head, desc) =>
    `<div class="caps">Limbinal &nbsp; / &nbsp; Author desk</div><h1>${esc(head)}</h1>${hint(desc)}`
  const ref = p =>
    `<button class="ref" data-do="jump" data-v="${p.key}"><b>${esc(p.key)}</b><span>${esc(p.text)}</span></button>`
  const passage = key =>
    index.passages.has(key)
      ? ref(index.passages.get(key))
      : `<p class="bad">Review ${esc(key)} · passage changed</p>`
  const categories = {
    Characters: [
      'Character',
      'M16 21v-2a6 6 0 0 0-12 0v2 M10 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M17 4q6 4 0 7 M18 14q4 1 4 7',
    ],
    Locations: [
      'Location',
      'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    ],
    Objects: ['Object', 'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5m-10 5v10'],
    Lore: [
      'Lore',
      'M4 3h14a2 2 0 0 1 2 2v3h-4M2 5a2 2 0 0 1 4 0v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3H10v3a2 2 0 0 1-2 2M16 16V5q0-2 2-2M2 5v3h4m3 0h4m-4 4h3',
    ],
    'Plot points': ['Plot point', 'M3 20V4m18 16V4M3 12h5m8 0h5M8 12l4-5 4 5-4 5z'],
    Others: ['Article', 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6'],
  }
  const names = Object.keys(categories)
  const groupOf = a =>
    a.type === 'Article' && a.id === 'world'
      ? 'Locations'
      : names.find(n => categories[n][0] === a.type && a.type !== 'Article') ||
        (['Rule', 'Custom', 'Institution'].includes(a.type) ||
        (a.type === 'Article' && guide.some(g => g[0] === a.id && g[2] === 'Terms'))
          ? 'Lore'
          : 'Others')
  const icon = n =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${categories[n][1]}"/></svg>`
  const closed = new Set()
  const choices = [['', 'All sections'], ...sections]
  let listTop = 0
  function library() {
    return `<div class="categories" role="group" aria-label="Browse by category">${['', ...names].map(n => `<button data-do="category" data-v="${n}" aria-pressed="${category === n}">${n ? icon(n) : ''}${n || 'All'}</button>`).join('')}</div>
    <aside><div class="find"><input id="query" type="search" aria-label="Search articles" placeholder="Search the Codex" value="${esc(query)}">${button('new', '+ New', categories[category]?.[0] || 'Article', 'primary')}</div>
    <div class="pickerRow"><div class="wheel" tabindex="0" role="listbox" aria-label="Manuscript section">${choices.map(([, title], i) => `<div role="option" id="section-${i}" data-index="${i}">${esc(title)}</div>`).join('')}</div>
    <div><button data-do="step" data-v="-1" aria-label="Previous section">⌃</button><button data-do="step" data-v="1" aria-label="Next section">⌄</button></div></div>
    <div class="between"><small id="count" aria-live="polite"></small>${button('clear', 'Reset', '', 'bare')}</div><div class="list"></div></aside>`
  }
  const position = () => choices.findIndex(([key]) => key === scope)
  function pick(i, scroll = true) {
    const wheel = $('.wheel')
    i = Math.max(0, Math.min(i, choices.length - 1))
    if (scroll) wheel.scrollTop = i * wheel.firstChild.offsetHeight
    wheel.setAttribute('aria-activedescendant', 'section-' + i)
    Array.from(wheel.children).forEach((el, j) => el.setAttribute('aria-selected', i === j))
    if (choices[i][0] !== scope) {
      closed.clear()
      scope = choices[i][0]
      results()
    }
  }
  function mountWheel() {
    const wheel = $('.wheel')
    pick(position())
    wheel.addEventListener('scroll', () => {
      if (wheel.isConnected && wheel.clientHeight)
        pick(Math.round(wheel.scrollTop / wheel.firstChild.offsetHeight), false)
    })
    wheel.addEventListener('click', e => {
      if (e.target.dataset.index) pick(+e.target.dataset.index)
    })
    wheel.addEventListener('keydown', e => {
      const i = position()
      const keys = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: choices.length - 1 }
      if (Object.hasOwn(keys, e.key)) {
        e.preventDefault()
        pick(keys[e.key])
      }
    })
  }
  function results() {
    const term = query.trim().toLowerCase()
    const groups = new Map(names.filter(n => !category || category === n).map(n => [n, []]))
    let count = 0
    for (const a of rows) {
      const entries = groups.get(groupOf(a))
      if (!entries || (scope && !index.chapterIds(a).includes(scope))) continue
      if (
        term &&
        ![a.title, a.type, a.status, a.body, ...a.aliases, ...Object.values(a.fields)]
          .join(' ')
          .toLowerCase()
          .includes(term)
      )
        continue
      entries.push(a)
      count++
    }
    $('#count').textContent = count + ' of ' + rows.length + ' articles'
    $('.list').innerHTML =
      Array.from(groups, ([n, items]) => {
        if (!items.length) return ''
        const expanded = !closed.has(n)
        return `<section><button class="group" aria-expanded="${expanded}" data-do="group" data-v="${n}">${n}<small>${items.length} ${items.length === 1 ? 'entry' : 'entries'}</small><i></i></button><div ${expanded ? '' : 'hidden'}>${items.map(a => `<button class="item ${a.id === id ? 'active' : ''}" data-do="open" data-v="${esc(a.id)}" aria-current="${a.id === id}">${image(a, 'thumb') || '<i class="thumb">' + icon(n) + '</i>'}<span><span class="rowTitle"><strong>${esc(a.title)}</strong>${a.type !== categories[n][0] || a.status === 'Idea' ? '<em>' + esc(a.status === 'Idea' ? 'Idea' : a.type) + '</em>' : ''}</span><small>${esc((a.fields.Profile || a.body || a.fields.Role || a.type).slice(0, 230))}</small></span></button>`).join('')}</div></section>`
      }).join('') || hint('No articles here. Try another section or reset the library.')
    $('.list').scrollTop = 0
  }
  function wiki(a, linked, beats, intro, rest, selected) {
    const f = a.fields
    const pictures = unique([
      ...(a.art && guide.some(g => g[3] === a.art) ? [a.art] : []),
      ...(Object.hasOwn(portraits, a.id) ? portraits[a.id] : []),
    ])
    const quote = index.passages.get(f['Quotation ID'])
    const facts = [
      ['Role', f.Role],
      ['Also known as', a.aliases.join(', ')],
      ['First reveal', a.from],
      ['Story time', a.when],
      ['Sections', index.chapterIds(a).length],
      ['Linked events', beats.length],
    ]
    const profile = `<div class="profile">${pictures.length ? `<img id="portrait" src="${esc(art(pictures[0]))}" alt="${esc(a.title)}">${pictures.length > 1 ? `<div class="gallery">${pictures.map((key, i) => `<button data-do="portrait" data-v="${i}" aria-label="Portrait ${i + 1}" aria-pressed="${!i}"><img src="${esc(art(key))}" alt=""></button>`).join('')}</div>` : ''}` : ''}
      <dl>${facts
        .filter(([, v]) => v)
        .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)
        .join('')}</dl></div>`
    const prose = t => (t ? `<p class="prose">${esc(t)}</p>` : '')
    const connections = linked.filter(x => x.type !== 'Plot point')
    const notes = ['Motive', 'Blind spot', 'Change']
      .filter(k => f[k])
      .map(k => `<div><b>${k}</b>${prose(f[k])}</div>`)
      .join('')
    const parts = [
      ['Appearance', prose(f.Appearance)],
      ['Personality', prose(f.Personality)],
      [
        'Relationships',
        prose(f.Relationships) +
          (connections.some(x => x.type === 'Character')
            ? `<div class="chips">${connections
                .filter(x => x.type === 'Character')
                .map(link)
                .join('')}</div>`
            : ''),
      ],
      [
        'History',
        prose(f.History) +
          (beats.length
            ? `<div class="events">${beats.map(b => `<div><small>${esc(b.from)}</small>${button('open', b.title, b.id, 'bare')}</div>`).join('')}</div>${button('arc', 'View timeline')}`
            : ''),
      ],
      ['Motivation & change', notes ? `<div class="notes">${notes}</div>` : ''],
      ['Trivia', prose(f.Trivia) + prose(rest.join('\n\n'))],
      [
        'Connections',
        connections.some(x => x.type !== 'Character')
          ? `<div class="chips">${connections
              .filter(x => x.type !== 'Character')
              .map(link)
              .join('')}</div>`
          : '',
      ],
      [
        'Manuscript',
        hint('Select a section to see citations, linked events and mentions.') +
          `<div class="chips">${sectionButtons(a) || hint('No sections linked yet.')}</div>${lookAt ? `<div class="card"><div class="between"><b>${esc(lookAt + ' · ' + book.find(c => c.id === lookAt)?.title)}</b>${button('look', 'Clear')}</div>${selected.map(passage).join('') || hint('Reveal marker only.')}</div>` : ''}`,
      ],
      ['References', a.sources.map(passage).join('')],
    ].filter(([, html]) => html)
    return `<div class="wiki"><div class="caps">Character</div><h1 tabindex="-1" id="wiki-top">${esc(a.title)}</h1>
    <div class="bio"><div class="intro">${quote ? `<blockquote>${esc(quote.text.match(/“[^”]+”/)?.[0] || quote.text)} ${button('jump', quote.key, quote.key, 'bare')}</blockquote>` : ''}
    <p class="lead">${esc(f.Profile || intro)}</p>${f.Profile && intro !== f.Profile ? prose(intro) : ''}</div>
    ${profile}
    <div class="contents"><b>Contents</b>${parts.map(([k], i) => button('anchor', k, i, 'bare')).join('')}</div></div>
    ${parts.map(([k, html], i) => `<section><h2 tabindex="-1" id="wiki-${i}">${k}</h2>${html}</section>`).join('')}
    ${button('anchor', '↑ Back to top', 'top', 'bare')}</div>`
  }
  function detail(a) {
    const linked = index.linked(a),
      hits = index.hits.get(a.id)
    const beats = index.beats.filter(x => linked.includes(x))
    const [intro, ...rest] = a.body.split('\n\n')
    const selected = lookAt
      ? unique([
          ...a.sources.filter(k => k.split('.')[0] === lookAt),
          ...(hits.get(lookAt) || []).map(p => p.key),
          ...beats
            .filter(b => b.from === lookAt)
            .flatMap(b => b.sources.filter(k => k.split('.')[0] === lookAt)),
        ])
      : []
    const toolbar = `<div class="sheet"><div class="between"><div class="bar">${button('browse', '‹ Library', '', 'mobile')}${history.length ? button('back', '← Back', '', 'bare') : ''}<span class="badge">${a.status}</span></div>
 <div class="bar">${button('edit', 'Edit')}${button('studio', 'Brainstorm', '', 'primary')}</div></div>
`
    if (a.type === 'Character')
      return toolbar + wiki(a, linked, beats, intro, rest, selected) + '</div>'
    return (
      toolbar +
      `<div class="hero">${image(a, 'portrait ' + (a.type === 'Character' ? '' : 'landscape'))}<div><div class="caps">${esc([a.type, a.when, a.from ? 'Reveal ' + a.from : ''].filter(Boolean).join(' · '))}</div><h1>${esc(a.title)}</h1>
 <p class="lead">${esc(intro)}</p></div></div>
 ${rest.length ? '<p class="prose">' + esc(rest.join('\n\n')) + '</p>' : ''}
 ${a.aliases.length ? hint('Also indexed as ' + a.aliases.join(' · ')) : ''}
 ${
   Object.values(a.fields).some(Boolean)
     ? '<h2>Author notes</h2>' +
       hint('Interpretations and continuity notes. Check them against the passages below.') +
       '<div class="fields">' +
       Object.entries(a.fields)
         .filter(([, v]) => v)
         .map(
           ([k, v]) =>
             '<div class="card"><div class="caps">' +
             esc(k) +
             '</div><p class="prose">' +
             esc(v) +
             '</p></div>'
         )
         .join('') +
       '</div>'
     : ''
 }
 <div class="between"><h2>Across the manuscript</h2>${beats.length ? button('arc', 'View arc · ' + beats.length) : ''}</div>
 ${hint('Choose a section for linked evidence and literal mentions. A mention need not mean a character is present.')}
 <div class="chips">${sectionButtons(a) || hint('No sections linked yet.')}</div>
 ${lookAt ? '<div class="card"><div class="between"><b>' + esc(lookAt + ' · ' + book.find(c => c.id === lookAt)?.title) + '</b>' + button('look', 'Clear') + '</div>' + selected.map(passage).join('') + (selected.length ? '' : hint('Reveal marker only.')) + '</div>' : ''}
 ${
   linked.length
     ? '<h2>Connections</h2><div class="chips">' +
       linked
         .filter(x => x.type !== 'Plot point')
         .map(link)
         .join('') +
       '</div>'
     : ''
 }
 ${beats.length ? '<details><summary>Linked events · ' + beats.length + '</summary>' + beats.map(x => '<div class="chips">' + esc(x.from) + ' ' + link(x) + '</div>').join('') + '</details>' : ''}
 ${a.sources.length ? '<h2>Source passages</h2>' + a.sources.map(passage).join('') : ''}
 </div>`
    )
  }
  function timeline() {
    let beats = index.beats.filter(a => !person || index.linked(a).some(b => b.id === person))
    if (chronological) beats.sort((a, b) => a.order - b.order)
    return `<div class="sheet">${title('Timeline', 'Follow the order of discovery or reconstruct events. Story time is an editorial estimate. Equal ranks can run in parallel.')}
 <div class="tools">${button('sort', 'Reading order', 'reading', !chronological ? 'primary' : '')}${button('sort', 'Story time', 'story', chronological ? 'primary' : '')}${select(
   'person',
   'Follow a connection',
   [
     ['', 'All connections'],
     ...sorted()
       .filter(a => index.linked(a).some(b => b.type === 'Plot point'))
       .map(a => [a.id, a.title]),
   ],
   person
 )}${button('new', '+ Beat', 'Plot point')}</div>
 <p class="small">${beats.length} events</p>
 ${beats.map(a => `<div class="track"><div class="card"><div class="caps">${chronological ? 'Rank ' + a.order + ' · ' : ''}${esc(a.when)} · Reveal ${esc(a.from || 'unset')} · ${a.status}</div><h3>${button('open', a.title, a.id, 'bare')}</h3><p>${esc(a.body)}</p><p class="muted">${esc(a.fields.Consequence || '')}</p><div class="chips">${index.linked(a).map(link).join('')}</div></div></div>`).join('') || hint('No beats for this combination.')}</div>`
  }
  function mapView() {
    const lane = b => (b.fields.Thread ?? b.tags[0])?.trim() || 'General'
    const lanes = unique(index.beats.map(lane))
    return `<div class="sheet wide">${title('The whole story', 'Read across a row to compare threads in one section. Read down a column to follow a question through the book. Each event opens its evidence and consequences.')}
 <div class="tools">${button('nav', 'Read as timeline', 'Timeline')}${button('nav', 'Track individual articles', 'Threads')}</div>
 <div class="scroll"><table class="plot"><thead><tr><th>Reveal</th>${lanes.map(l => '<th>' + esc(l) + '</th>').join('')}</tr></thead>
 <tbody>${book
   .map(c => {
     const events = index.beats.filter(b => b.from === c.id)
     return (
       '<tr><td>' +
       button('section', c.id + ' · ' + c.title, c.id, 'bare') +
       '</td>' +
       lanes
         .map(
           (l, i) =>
             '<td style="--band:' +
             ((i * 47 + 153) % 360) +
             '">' +
             events
               .filter(b => lane(b) === l)
               .map(b => button('open', b.title, b.id))
               .join('') +
             '</td>'
         )
         .join('') +
       '</tr>'
     )
   })
   .join('')}</tbody></table></div></div>`
  }
  function matrix() {
    const visible = rows.filter(a => a.type === matrixKind)
    return `<div class="sheet wide">${title('Story threads', 'Gold cells mark cited passages, reveals or linked events. Grey cells count literal mentions by paragraph. Select a cell to inspect the evidence.')}
 <div class="tools">${select('matrix', 'Rows', types, matrixKind)}${button('here', 'Current chapter · ' + chapter)}</div>
 <div class="scroll"><table><thead><tr><th>Article / section</th>${book.map(c => '<th title="' + esc(c.title) + '">' + c.id + '</th>').join('')}</tr></thead><tbody>${visible
   .map(a => {
     const direct = new Set([
       a.from,
       ...a.sources.map(k => k.split('.')[0]),
       ...index
         .linked(a)
         .filter(x => x.type === 'Plot point')
         .map(x => x.from),
     ])
     return (
       '<tr><td>' +
       button('open', a.title, a.id, 'bare') +
       '</td>' +
       book
         .map(c => {
           const n = index.hits.get(a.id).get(c.id)?.length || 0,
             anchor = direct.has(c.id)
           return (
             '<td>' +
             (n || anchor
               ? `<button aria-label="${esc(a.title + ' · ' + c.id)}" class="dot ${anchor ? 'anchor' : ''}" data-do="cell" data-v="${a.id}:${c.id}">${n || '◆'}</button>`
               : '') +
             '</td>'
           )
         })
         .join('') +
       '</tr>'
     )
   })
   .join('')}</tbody></table></div></div>`
  }
  function review() {
    return `<div class="sheet">${title('Continuity review', 'These local checks find broken evidence, shared aliases, mentions before a reveal and missing links. Use Studio for questions of logic, motive and meaning.')}
 <div class="notice">${index.issues.length ? index.issues.length + ' items to review' : 'No structural issues detected. Narrative consistency still needs a reading.'}</div>
 ${index.issues.map(x => '<div class="card">' + link(index.byId.get(x.id)) + ' ' + esc(x.text) + '</div>').join('')}
 <h2>Check a thread</h2>${hint('Compare linked evidence with your current draft, including unsaved edits.')}
 <div class="tools">${select(
   'audit',
   'Subject',
   sorted().map(a => [a.id, a.title]),
   id
 )}${button('audit', 'Review in Studio', '', 'primary')}</div>
 <h2>Rules and recurring details</h2><div class="chips">${rows
   .filter(
     a =>
       ['Rule', 'Custom', 'Theme', 'Lore'].includes(a.type) ||
       (a.type === 'Object' && a.fields.Meaning)
   )
   .map(link)
   .join('')}</div></div>`
  }
  const input = (key, label, value, max = 140) =>
    `<label>${label}<input name="${key}" value="${esc(value)}" maxlength="${max}"></label>`
  const area = (key, label, value, n = 3) =>
    `<label>${label}<textarea name="${key}" rows="${n}" maxlength="${key === 'body' ? 24000 : 12000}">${esc(value)}</textarea></label>`
  function picker(selected, exclude) {
    return `<input type="search" id="linkSearch" placeholder="Find by title or type" aria-label="Filter connections"><div class="picker">${sorted()
      .filter(a => a.id !== exclude)
      .sort((a, b) => Number(selected.includes(b.id)) - Number(selected.includes(a.id)))
      .map(
        a =>
          `<label class="check" data-search="${esc([a.title, a.type].join(' ').toLowerCase())}"><input type="checkbox" name="links" value="${a.id}" ${selected.includes(a.id) ? 'checked' : ''}>${esc(a.title + ' · ' + a.type)}</label>`
      )
      .join('')}</div>`
  }
  function fields(a) {
    return kinds[a.type]
      .map(k =>
        area(
          k,
          k === 'Quotation ID' ? 'Quotation ID (e.g. 12.150)' : k,
          a.fields[k] ?? (k === 'Thread' ? a.tags[0] : '') ?? '',
          ['Profile', 'Personality', 'Relationships', 'History'].includes(k) ? 6 : 2
        )
      )
      .join('')
  }
  function form(a) {
    return `<form class="sheet"><div class="between"><h2>${a.id ? 'Edit article' : 'New article'}</h2>${button('cancel', 'Cancel')}</div>
 <div class="cols"><label>Type${select('type', 'Type', types, a.type)}</label><label>Status${select('status', 'Standing', statuses, a.status)}</label></div>
 ${input('title', 'Title', a.title)}${area('body', 'Article', a.body, 5)}
 ${input('aliases', 'Aliases · comma separated', a.aliases.join(', '), 2000)}
 <div class="cols"><label>Reveal in section${select('from', 'First reveal', [['', 'Unspecified'], ...sections], a.from)}</label>${input('when', 'Story time or date', a.when)}</div>
 <label>Story time rank · equal values can overlap<input type="number" step="any" name="order" value="${a.order}"></label>
 <div class="cols" id="fields">${fields(a)}</div>
 ${input('sources', 'Paragraph IDs · comma separated', a.sources.join(', '), 5500)}
 <details><summary>Find a source in the draft</summary>${select('findSection', 'Source chapter', sections, a.from || chapter)}<input type="search" placeholder="Find text" id="findText" aria-label="Find text"><div class="picker" id="findList"></div></details>
 <details open><summary>Connections · linked both ways</summary>${picker(a.links, a.id)}</details>
 <div class="between">${a.id ? button('remove', 'Delete article', '', 'bad') : ''}<div class="bar">${button('cancel', 'Cancel')}<button class="primary" type="submit">Apply article</button></div></div>${hint('Apply updates the workspace. Save Codex stores all changes separately from the manuscript.')}</form>`
  }
  function findSources() {
    const q = $('#findText').value.toLowerCase(),
      ps = index.sections.get($('[name=findSection]').value) || []
    $('#findList').innerHTML = ps
      .filter(p => p.text.toLowerCase().includes(q))
      .map(p => button('cite', p.key + ' · ' + p.text.slice(0, 115), p.key, 'bare'))
      .join('')
  }
  function apply() {
    const f = new FormData($('form')),
      type = f.get('type')
    const a = {
      ...editing,
      id: editing.id || 'n' + crypto.randomUUID(),
      title: f.get('title').trim(),
      body: f.get('body'),
      type,
      status: f.get('status'),
      order: Number(f.get('order')),
      from: f.get('from'),
      when: f.get('when'),
      aliases: csv(f.get('aliases')),
      links: f.getAll('links'),
      sources: csv(f.get('sources')),
      fields: Object.fromEntries(
        kinds[type]
          .map(k => [k, f.get(k)])
          .filter(([k, v]) => v || ['Profile', 'Thread'].includes(k))
      ),
    }
    if (!a.title) {
      tell('Give the article a title.')
      return false
    }
    if (a.type === 'Plot point' && !a.from) {
      tell('Choose the section where readers discover this event.')
      return false
    }
    const next = editing.id ? rows.map(r => (r.id === a.id ? a : r)) : [a, ...rows]
    if (a.fields['Quotation ID'] && a.fields['Quotation ID'] !== editing.fields['Quotation ID']) {
      const key = a.fields['Quotation ID'].trim()
      if (!index.passages.has(key)) {
        tell('Choose a paragraph ID from the draft for the quotation.')
        return false
      }
      a.fields['Quotation ID'] = key
      a.sources = unique([...a.sources, key])
    }
    if (!validate(next)) {
      tell('Check source IDs (09.096), alias lengths, or backup size.')
      return false
    }
    if (!fromStudio && a.id !== id && !clearStudio()) return false
    editing = null
    formDirty = false
    resetFilters()
    replace(next, a.id, a.id === id)
    return true
  }
  function brief() {
    return contextFor(index, {
      subject: id,
      through,
      task,
      question,
      idea: ideas,
      full,
      pins,
      selection: includeSelection && through === chapter ? selection : '',
    })
  }
  function studio() {
    const a = current()
    return `<div class="sheet">${title('Studio', 'Start from one subject. The brief follows links, cited passages and mentions in the chosen section. Nothing runs until you ask.')}
 <div class="tools">${select(
   'subject',
   'Studio subject',
   sorted().map(x => [x.id, x.title]),
   id
 )}${select('task', 'Task', Object.keys(tasks), task)}</div>
 <div class="card"><div class="caps">${esc(a.type)} · ${a.status}</div><h3>${esc(a.title)}</h3><p>${esc(tasks[task])}</p>
 <div class="chips">${index.linked(a).slice(0, 10).map(link).join('')}</div>
 <div class="cols"><label>Read through${select('through', 'Read through', sections, through)}</label><label>Context${select(
   'mode',
   'Context',
   [
     ['full', 'Author notes + passages'],
     ['strict', 'Passages only'],
   ],
   full ? 'full' : 'strict'
 )}</label></div>
 ${full ? hint('Author notes can include later events. Use passages only to limit spoilers.') + '<label class="check"><input name="idea" type="checkbox" ' + (ideas ? 'checked' : '') + '>Include ideas and saved AI suggestions</label>' : hint('Excludes summaries, character sheets and articles. Only quoted draft passages through this section are used.')}
 ${selection && through === chapter ? '<label class="check"><input type="checkbox" name="selection" ' + (includeSelection ? 'checked' : '') + '>Include selected draft text (up to 4,000 characters)</label>' : ''}
 <details><summary>Prioritize more articles · <span id="pinCount">${pins.length}</span></summary>${picker(pins, id)}</details></div>
 <div class="tools" style="display:block">${area('question', 'Your question or scene direction', question)}</div>
 <div id="briefNote" class="muted"></div><details id="packet"><summary>Inspect the exact brief · <span id="size"></span> characters</summary><pre class="brief"></pre></details>
 <div class="bar">${button('copy', 'Copy brief', '', 'primary')}${device ? button('device', 'Ask on device') : ''}${ask ? button('cloud', 'Send brief to OpenAI') : ''}</div>
 <p class="small" style="margin:12px 0">${device ? 'On-device AI may download a model on first use. ' : ''}${ask ? 'Only the OpenAI button sends the displayed brief to the hosted model. ' : ''}For an external chat, copy the brief and paste the reply below. Suggestions stay outside canon.</p>
 ${working ? '<p role="status">Reading the brief…</p>' : ''}
 ${area('response', 'Working notes or AI reply', answer, 7)}
 <div class="tools">${button('keep', 'Save as linked idea')}${button('follow', 'Use in follow-up')}${button('open', 'Return to article', id, 'bare')}</div></div>`
  }
  function refreshBrief() {
    const prompt = brief()
    $('.brief').textContent = prompt
    $('#size').textContent = prompt.length.toLocaleString()
    $('#pinCount').textContent = pins.length
    const a = current()
    $('#briefNote').textContent =
      a.status === 'Idea' && (!ideas || !full)
        ? 'This subject is an idea. To include its text, choose Author notes and check Include ideas.'
        : a.from && book.findIndex(c => c.id === a.from) > book.findIndex(c => c.id === through)
          ? 'This subject is revealed later and is excluded from the brief.'
          : ''
  }
  function backup() {
    return `<div class="sheet">${title('Backup & restore', 'Codex changes save independently of your manuscript. A backup includes articles, author notes, links and ideas. Keep it private.')}
 <h2>${rows.length} articles</h2>${hint('Revision ' + revision + ' · ' + (dirty ? 'Unsaved changes' : 'No pending changes') + ' · ' + Math.round(JSON.stringify(rows).length / 8500) + '% of capacity')}
 <div class="tools">${button('export', 'Export JSON', '', 'primary')}</div>
 <h2>Restore a Codex</h2>${hint('Choose an exported JSON file. Review the replacement before saving. Your chapters will stay unchanged.')}
 <input id="restore" type="file" accept=".json,application/json" aria-label="Import Codex backup">
 <h2>Reference edition</h2>${hint('Start again from the published field guide and the curated plot map. Export custom notes first.')}
 <div class="tools">${button('reset', 'Restore reference articles')}</div></div>`
  }
  function render() {
    tell('')
    nav()
    if ($('.list')?.clientHeight) listTop = $('.list').scrollTop
    if (editing) {
      main.innerHTML = form(editing)
      findSources()
    } else if (tab === 'Articles') {
      main.innerHTML =
        '<div class="grid ' +
        (browse ? 'browsing' : 'reading') +
        '">' +
        library() +
        '<article>' +
        detail(current()) +
        '</article></div>'
      results()
      $('.list').scrollTop = listTop
      mountWheel()
      $('.categories [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' })
    } else {
      main.innerHTML = {
        Overview: mapView,
        Timeline: timeline,
        Threads: matrix,
        Review: review,
        Studio: studio,
        Backup: backup,
      }[tab]()
      if (tab === 'Studio') {
        refreshBrief()
        $('[name=question]').maxLength = 2500
      }
    }
    main.scrollTop = 0
    $('nav .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function rewind() {
    listTop = 0
    if ($('.list')) $('.list').scrollTop = 0
  }
  function resetFilters() {
    query = category = scope = ''
    closed.clear()
    rewind()
  }
  function replace(next, newId, preserve = false) {
    if (!validate(next)) throw Error('Invalid Codex. Please use a compatible JSON export.')
    resetFilters()
    const updated = withProfiles(next)
    rows = validate(updated) ? updated : next
    index = indexStory(rows, book, lines)
    dirty = true
    history = []
    pins = []
    person = ''
    if (!preserve) answer = question = ''
    id = newId || rows[0].id
    show(id)
  }
  function show(next, section = '', remember = false) {
    if (!index.byId.has(next)) return
    if (remember && next !== id) history.push(id)
    if (next !== id) {
      answer = question = ''
      pins = []
    }
    const group = groupOf(index.byId.get(next))
    if (category && category !== group) category = group
    closed.delete(group)
    id = next
    tab = 'Articles'
    lookAt = section
    browse = false
    render()
    $('.list .active')?.scrollIntoView({ block: 'nearest' })
    if (section) $('article .selected')?.scrollIntoView({ block: 'center' })
  }
  async function persist() {
    if (editing && !apply()) return
    if (!dirty && revision) {
      tell('The Codex is up to date.')
      return
    }
    saving = true
    nav()
    main.inert = true
    try {
      const result = await save(rows, revision)
      revision = result.revision
      dirty = false
      tell('Codex saved. The manuscript is unchanged.')
    } catch (err) {
      tell(err.message + ' Use Backup to export before closing.')
    } finally {
      saving = false
      main.inert = false
      nav()
    }
  }
  function before(e) {
    if (dirty || formDirty || saving || answer || question) {
      e.preventDefault()
      e.returnValue = true
    }
  }
  function leave(p) {
    if (saving || working) return
    if (
      (dirty || formDirty || answer || question) &&
      !confirm('Leave the Codex and discard unsaved changes or Studio notes?')
    )
      return
    window.removeEventListener('beforeunload', before)
    dlg.close()
    host.remove()
    if (p) jump(p.chapter, p.text)
  }
  async function askAI(cloud) {
    if (working) return
    if (answer && !confirm('Replace your current working notes with a new response?')) return
    const prompt = brief()

    working = true
    render()
    main.inert = true
    let session
    try {
      if (cloud) answer = await ask(prompt)
      else {
        session = await globalThis.LanguageModel.create()
        answer = await session.prompt(prompt)
      }
      render()
    } catch (err) {
      tell(err.message + ' Copy the brief to use another chat.')
    } finally {
      session?.destroy()
      working = false
      main.inert = false
      const msg = $('#msg').textContent
      render()
      tell(msg)
      $('[name=response]')?.scrollIntoView({ block: 'center' })
    }
  }
  function start(a) {
    fromStudio = tab === 'Studio'
    editing = structuredClone(a)
    formDirty = false
    render()
    $('[name=title]').focus()
  }
  function discardEditor() {
    if (formDirty && !confirm('Discard unapplied article edits?')) return false
    editing = null
    formDirty = false
    return true
  }
  function clearStudio() {
    if (
      (answer || question) &&
      !confirm(
        'Discard this Studio draft and change subjects? Save it as a linked idea to keep it.'
      )
    )
      return false
    question = answer = ''
    pins = []
    return true
  }
  async function act(key, v) {
    if (saving || working) return
    if (key === 'exit') return leave()
    if (key === 'save') return persist()
    if (key === 'nav') {
      if (!discardEditor()) return
      tab = v
      browse = v === 'Articles'
      render()
      return
    }
    if (key === 'cancel') {
      if (discardEditor()) render()
      return
    }
    if (key === 'remove') {
      if (rows.length === 1) {
        tell('Keep at least one article.')
        return
      }
      if (!confirm('Delete this article and remove its connections?')) return
      const remove = editing.id
      editing = null
      formDirty = false
      replace(
        rows
          .filter(a => a.id !== remove)
          .map(a => ({ ...a, links: a.links.filter(k => k !== remove) }))
      )
      return
    }
    if (key === 'cite') {
      const el = $('[name=sources]')
      el.value = unique([...csv(el.value), v]).join(', ')
      formDirty = true
      nav()
      tell('Linked ' + v)
      return
    }
    if (key === 'category') {
      category = v
      browse = true
      if (v) closed.delete(v)
      else closed.clear()
      rewind()
      render()
      $('.categories [aria-pressed=true]').focus({ preventScroll: true })
      return
    }
    if (key === 'group') {
      const group = all('.group').find(el => el.dataset.v === v)
      if (closed.has(v)) closed.delete(v)
      else closed.add(v)
      group.setAttribute('aria-expanded', !closed.has(v))
      group.nextElementSibling.hidden = closed.has(v)
      return
    }
    if (key === 'step') return pick(position() + Number(v))
    if (key === 'anchor') {
      const heading = root.getElementById('wiki-' + v)
      heading.focus({ preventScroll: true })
      if (v === 'top') $('article').scrollTop = 0
      else heading.scrollIntoView({ block: 'start' })
      return
    }
    if (key === 'portrait') {
      const gallery = all('.gallery button')
      $('#portrait').src = gallery[Number(v)].firstElementChild.src
      gallery.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v))
      return
    }
    if (key === 'new') {
      const a = article(v || 'Article')
      a.from = scope || (a.type === 'Plot point' ? chapter : '')
      a.links = person && a.type === 'Plot point' ? [person] : []
      start(a)
      return
    }
    if (key === 'edit') return start(current())
    if (key === 'open' || key === 'back' || key === 'cell') {
      const [next, section] = key === 'back' ? [history.at(-1)] : v.split(':')
      if (next !== id && !clearStudio()) return
      if (key === 'back') history.pop()
      return show(next, section, key !== 'back')
    }
    if (key === 'jump') return leave(index.passages.get(v))
    if (key === 'look') {
      lookAt = v
      $('article').innerHTML = detail(current())
      $('article .selected')?.scrollIntoView({ block: 'center' })
      return
    }
    if (key === 'browse') {
      browse = true
      render()
      return
    }
    if (key === 'clear') {
      resetFilters()
      render()
      return
    }
    if (key === 'here' || key === 'section') {
      resetFilters()
      if (key === 'section') scope = v
      else if (key === 'here') scope = chapter
      tab = 'Articles'
      browse = true
      render()
      return
    }
    if (key === 'arc') {
      person = id
      tab = 'Timeline'
      render()
      return
    }
    if (key === 'sort') {
      chronological = v === 'story'
      render()
      return
    }
    if (key === 'studio' || key === 'audit') {
      if (key === 'audit') {
        const next = $('[name=audit]').value
        if (next !== id && !clearStudio()) return
        id = next
        task = 'Continuity'
      } else task = 'Brainstorm'
      tab = 'Studio'
      render()
      return
    }
    if (key === 'copy') {
      try {
        await navigator.clipboard.writeText(brief())
        tell('Brief copied. Paste it into your preferred chat.')
      } catch {
        $('#packet').open = true
        const range = document.createRange()
        range.selectNodeContents($('.brief'))
        const s = window.getSelection()
        s.removeAllRanges()
        s.addRange(range)
        tell('Select and copy the brief below.')
      }
      return
    }
    if (key === 'device' || key === 'cloud') return askAI(key === 'cloud')
    if (key === 'follow') {
      if (!answer.trim()) {
        tell('Add a reply first.')
        return
      }
      question = 'Previous suggestion, not canon:\n' + answer.slice(0, 1750) + '\n\nFollow-up: '
      answer = ''
      render()
      $('[name=question]').focus()
      return
    }
    if (key === 'keep') {
      if (!answer.trim()) {
        tell('Add a reply or notes first.')
        return
      }
      start({
        ...article(),
        title: (current().title + ' · ' + task).slice(0, 140),
        body: [question, answer].filter(Boolean).join('\n\n'),
        links: [id],
        from: through,
      })
      formDirty = true
      nav()
      return
    }
    if (key === 'export') {
      download(
        'Limbinal-Codex-v' + revision + '.json',
        JSON.stringify({ format: 'limbinal-codex-1', rows }, null, 2)
      )
      return
    }
    if (
      key === 'reset' &&
      confirm('Replace the workspace with the original articles? Save Codex to commit.')
    )
      replace(initialRows ?? seed(guide, cards))
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('button[data-do]')
    if (b) act(b.dataset.do, b.dataset.v || '').catch(err => tell(err.message))
  })
  root.addEventListener('submit', e => {
    e.preventDefault()
    apply()
  })
  root.addEventListener('input', e => {
    const el = e.target
    if (el.id === 'query') {
      closed.clear()
      query = el.value
      results()
      return
    }
    if (el.id === 'linkSearch') {
      for (const l of all('[data-search]'))
        l.hidden = !l.dataset.search.includes(el.value.toLowerCase())
      return
    }
    if (el.id === 'findText') {
      findSources()
      return
    }
    if (editing) {
      if (!formDirty) {
        formDirty = true
        nav()
      }
      return
    }
    if (el.name === 'question') {
      question = el.value
      refreshBrief()
    }
    if (el.name === 'response') answer = el.value
  })
  root.addEventListener('change', async e => {
    const el = e.target,
      v = el.value
    if (el.id === 'restore') {
      try {
        const f = el.files[0]
        if (!f) return
        if (f.size > 5000000) throw Error('Backup exceeds 5 MB.')
        const obj = JSON.parse(await f.text())
        if (obj.format !== 'limbinal-codex-1' || !validate(obj.rows))
          throw Error('Invalid Codex backup.')
        if (
          confirm(
            'Replace this workspace with ' + obj.rows.length + ' articles? Save Codex to commit.'
          )
        )
          replace(obj.rows)
      } catch (err) {
        tell(err.message)
      }
      el.value = ''
      return
    }
    if (editing) {
      if (el.name === 'findSection') findSources()
      if (el.name === 'type') {
        if (
          all('#fields textarea').some(t => t.value) &&
          !confirm('Changing type will clear the type-specific notes. Continue?')
        ) {
          el.value = editing.type
          return
        }
        if (v === 'Plot point' && !$('[name=from]').value) $('[name=from]').value = chapter
        editing.type = v
        editing.fields = {}
        $('#fields').innerHTML = fields(editing)
      }
      return
    }
    switch (el.name) {
      case 'person':
        person = v
        break
      case 'matrix':
        matrixKind = v
        break
      case 'subject':
        if (!clearStudio()) {
          el.value = id
          return
        }
        id = v
        break
      case 'task':
        task = v
        break
      case 'through':
        through = v
        break
      case 'mode':
        full = v === 'full'
        break
      case 'idea':
        ideas = el.checked
        break
      case 'selection':
        includeSelection = el.checked
        break
      case 'links':
        pins = all('[name=links]:checked').map(x => x.value)
        refreshBrief()
        return
      default:
        return
    }
    render()
  })
  dlg.oncancel = e => {
    e.preventDefault()
    if (editing) act('cancel', '')
    else leave()
  }
  window.addEventListener('beforeunload', before)
  dlg.showModal()
  render()
  if (globalThis.LanguageModel?.availability)
    globalThis.LanguageModel.availability()
      .then(v => {
        device = v !== 'unavailable'
        if (device && tab === 'Studio' && !editing && !working && host.isConnected) render()
      })
      .catch(() => {})
}
