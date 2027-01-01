import { expandStory } from './codex-story.mjs'
import {
  scenePreview,
  chapterName,
  lineName,
  readLine,
  normalizeCitations,
  wordCount,
  sceneIndex,
  chaptersOf,
  thread,
  guidingQuestions,
} from './codex-desk.mjs'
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
  initialTab = 'Articles',
  sceneNumber = 1,
  conversations = new Map(),
}) {
  let rows = data.rows ?? initialRows ?? seed(guide, cards)
  if (!validate(rows)) throw Error('This Codex needs a compatible backup. Nothing was changed.')
  const upgraded = expandStory(withProfiles(rows), article)
  if (validate(upgraded)) rows = upgraded
  let revision = data.revision || 0,
    index = indexStory(rows, book, lines),
    dirty = false,
    saving = false
  let tab = initialTab,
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
  const sections = book.map(c => [c.id, chapterName(c.id) + ' · ' + c.title])
  const sorted = () => [...rows].sort((a, b) => a.title.localeCompare(b.title))
  const link = a => button('open', a.title, a.id, 'chip')
  const sectionButtons = a =>
    book
      .filter(c => index.chapterIds(a).includes(c.id))
      .map(c =>
        button('look', chapterName(c.id), c.id, 'chip ' + (lookAt === c.id ? 'selected' : ''))
      )
      .join('')
  const image = (a, cls) =>
    a.art && guide.some(x => x[3] === a.art)
      ? `<img class="${cls}" src="${esc(art(a.art))}" alt="" loading="lazy">`
      : ''
  const nav = () => {
    $('header').innerHTML =
      `<div class="identity"><strong>Codex</strong><small class="desktop">Limbinal &nbsp; / &nbsp; Last Orders</small></div><div class="bar"><small>${saving ? 'Saving…' : formDirty ? 'Editing' : dirty ? 'Unsaved' : revision ? 'Saved · v' + revision : 'Private'}</small><button class="save" data-do="save" ${saving ? 'disabled' : ''}>Save Codex</button>${button('exit', 'Write')}</div>`
    $('nav').innerHTML = [
      'Plan',
      'Articles',
      'Timeline',
      'Threads',
      'Insights',
      'Studio',
      'Review',
      'Backup',
    ]
      .map(x =>
        button(
          'nav',
          x === 'Review' && index.issues.length
            ? 'Review · ' + index.issues.length
            : { Threads: 'Storylines', Articles: 'Codex' }[x] || x,
          x,
          (tab === x ? 'on ' : '') + (x === 'Backup' ? 'push' : '')
        )
      )
      .join('')
  }
  const title = (head, desc) =>
    `<div class="caps">Limbinal &nbsp; / &nbsp; Author desk</div><h1>${esc(head)}</h1>${hint(desc)}`
  const ref = p =>
    `<button class="ref" data-do="jump" data-v="${p.key}"><b>${esc(lineName(p.key))}</b><span>${esc(p.text)}</span></button>`
  const passage = key =>
    index.passages.has(key)
      ? ref(index.passages.get(key))
      : `<p class="bad">Review ${esc(lineName(key))} · passage changed</p>`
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
      ['First reveal', a.from && chapterName(a.from)],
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
            ? `<div class="events">${beats.map(b => `<div><small>${esc(chapterName(b.from))}</small>${button('open', b.title, b.id, 'bare')}</div>`).join('')}</div>${button('arc', 'View timeline')}`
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
          `<div class="chips">${sectionButtons(a) || hint('No sections linked yet.')}</div>${lookAt ? `<div class="card"><div class="between"><b>${esc(chapterName(lookAt) + ' · ' + book.find(c => c.id === lookAt)?.title)}</b>${button('look', 'Clear')}</div>${selected.map(passage).join('') || hint('Reveal marker only.')}</div>` : ''}`,
      ],
      ['References', a.sources.map(passage).join('')],
    ].filter(([, html]) => html)
    return `<div class="wiki"><div class="caps">Character</div><h1 tabindex="-1" id="wiki-top">${esc(a.title)}</h1>
    <div class="bio"><div class="intro">${quote ? `<blockquote>${esc(quote.text.match(/“[^”]+”/)?.[0] || quote.text)} ${button('jump', lineName(quote.key), quote.key, 'bare')}</blockquote>` : ''}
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
    if (
      [
        'Location',
        'Object',
        'Lore',
        'Institution',
        'Rule',
        'Custom',
        'Article',
        'Plot point',
        'Scene note',
      ].includes(a.type)
    )
      return toolbar + worldPage(a, linked, beats, selected) + '</div>'
    return (
      toolbar +
      `<div class="hero">${image(a, 'portrait ' + (a.type === 'Character' ? '' : 'landscape'))}<div><div class="caps">${esc([a.type, a.when, a.from ? 'Reveal in ' + chapterName(a.from) : ''].filter(Boolean).join(' · '))}</div><h1>${esc(a.title)}</h1>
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
 ${lookAt ? '<div class="card"><div class="between"><b>' + esc(chapterName(lookAt) + ' · ' + book.find(c => c.id === lookAt)?.title) + '</b>' + button('look', 'Clear') + '</div>' + selected.map(passage).join('') + (selected.length ? '' : hint('Reveal marker only.')) + '</div>' : ''}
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
 ${beats.length ? '<details><summary>Linked events · ' + beats.length + '</summary>' + beats.map(x => '<div class="chips">' + esc(chapterName(x.from)) + ' ' + link(x) + '</div>').join('') + '</details>' : ''}
 ${a.sources.length ? '<h2>Source passages</h2>' + a.sources.map(passage).join('') : ''}
 </div>`
    )
  }
  let planId = chapter,
    focusScene = initialTab === 'Plan' ? sceneNumber : 1,
    filterThread = '',
    scale = 'Chapters',
    inspect = '',
    expanded = false,
    heatMode = 'Cells'
  const scenes = () => sceneIndex(index)
  const chapterTitle = id => chapterName(id) + ' · ' + (book.find(c => c.id === id)?.title || '')
  const count = n => n.toLocaleString('en-US')
  const mode = (key, label, value, on) =>
    `<button type="button" aria-pressed="${on}" data-do="${key}" data-v="${esc(value)}">${esc(label)}</button>`
  const sceneLabel = s => chapterName(s.chapter) + (s.number ? ' · Scene ' + s.number : '')
  const sceneKey = s => s.chapter + ':' + (s.number || 0)
  const launch = (s, label) => button('writeAt', label, s.ps[0]?.key || s.chapter, 'bare')
  const block = (name, body) =>
    body ? `<h3>${esc(name)}</h3><p class="storyText">${esc(body)}</p>` : ''
  function plan() {
    const allScenes = scenes(),
      c = book.find(x => x.id === planId) || book[0]
    const local = allScenes.filter(x => x.chapter === c.id)
    const loose = rows.filter(
      a => a.type === 'Scene note' && a.from === c.id && !local.some(s => s.notes.includes(a))
    )
    const here = index.beats.filter(x => x.from === c.id)
    const notes = local.flatMap(s => s.notes)
    return `<div class="planner"><aside class="chapters"><div class="caps">Manuscript</div><b>${book.length} chapters · ${count(book.reduce((sum, c) => sum + wordCount(c.body), 0))} words</b>
   <div>${book.map(x => mode('planChapter', chapterName(x.id) + ' · ' + x.title, x.id, x.id === c.id)).join('')}</div></aside>
   <div class="planPage"><div class="between"><div class="caps">${chapterName(c.id)} · ${local.length} scenes · ${count(wordCount(c.body))} words</div>${button('writeAt', 'Write chapter', c.id, 'primary')}</div><h1>${esc(c.title)}</h1>
   <p class="dek">${esc(here.map(b => b.body).join(' ') || notes[0]?.body || 'Add a scene note to outline this chapter.')}</p>
   <div class="bar">${button('newBeat', '+ Plot point', c.id)}${button('planChat', 'Discuss chapter', c.id)}</div>
   ${local
     .map(
       s => `<section class="sceneLine" id="plan-${s.number}"><div class="between"><span class="caps">Scene ${s.number} · ${count(s.words)} words</span>${launch(s, 'Write scene')}</div>
    <h2>${esc(s.notes[0]?.title || s.beats[0]?.title || s.ps[0]?.text.slice(0, 86) || 'New scene')}</h2>
    ${s.notes
      .map(
        a =>
          `<div class="sceneNote">${button('editAny', a.title + ' · Edit', a.id, 'bare')}${a.body ? `<p>${esc(a.body)}</p>` : ''}${Object.entries(
            a.fields
          )
            .filter(([k, v]) => v && k !== 'Scene number')
            .map(([k, v]) => `<p><b>${esc(k)}</b> ${esc(v)}</p>`)
            .join('')}</div>`
      )
      .join('')}
    ${s.beats.map(b => `<p>${link(b)} ${esc(b.fields.Consequence || b.body)}</p>`).join('')}
    ${s.ps.length ? `<details><summary>Opening lines</summary>${s.ps.slice(0, 3).map(ref).join('')}</details>` : ''}
    <div class="chips">${[...s.mentions.keys()]
      .map(k => index.byId.get(k))
      .filter(a => ['Character', 'Location'].includes(a.type))
      .slice(0, 9)
      .map(link)
      .join('')}</div>
    ${button('note', '+ Scene note', sceneKey(s), 'bare')}${button('sceneBeat', '+ Plot point', sceneKey(s), 'bare')}</section>`
     )
     .join('')}
   ${loose.length ? '<h2>Check scene numbers</h2>' + loose.map(link).join('') : ''}</div></div>`
  }
  function beatView(b, i, opened = false) {
    const f = b.fields
    const connected = index.linked(b)
    const src = b.sources.find(k => index.passages.has(k))
    return `<details class="beat" data-event="${esc(b.id)}" ${opened || expanded ? 'open' : ''}><summary><small>${esc(chapterName(b.from))}${b.when ? ' · ' + esc(b.when) : ''}${b.status === 'Idea' ? ' · Idea' : ''}</small><strong>${esc(b.title)}</strong><span>${esc(b.body)}</span></summary>
   <div class="eventBody">${block('What happens', f.Scene)}${block('What changes', f.Consequence)}${block('Open question', f.Question)}
   <div class="chips">${connected.map(link).join('')}</div>
   ${b.sources.length ? `<details class="evidence"><summary>Read ${b.sources.length} source passages</summary>${b.sources.map(passage).join('')}</details>` : ''}
   <div class="bar">${button('editAny', 'Edit event', b.id)}${button('discuss', 'Discuss', b.id)}${button('open', 'Open article', b.id, 'bare')}${src ? button('jump', lineName(src), src, 'bare') : ''}</div></div></details>`
  }
  function timeline() {
    const beats = index.beats.filter(b => !person || index.linked(b).some(x => x.id === person))
    if (chronological) beats.sort((x, y) => x.order - y.order)
    const people = sorted().filter(a => index.linked(a).some(b => b.type === 'Plot point'))
    return `<div class="sheet flow"><div class="caps">${beats.length} events</div><div class="between"><h1>Timeline</h1><div class="bar">${button('newBeat', '+ Add event', planId, 'primary')}${button('suggest', ask || device ? 'Suggest with AI' : 'Discuss event', planId)}</div></div>
    <div class="tools">${mode('sort', 'Reading order', 'reading', !chronological)}${mode('sort', 'Story time', 'story', chronological)}${button('expand', expanded ? 'Collapse all' : 'Expand all', '', 'bare')}</div>
    <details class="follow"><summary>${person ? 'Following ' + esc(index.byId.get(person)?.title) : 'Follow a character, place or object'}</summary><div class="chips">${button('person', 'Everyone', '', 'chip')}${people.map(a => button('person', a.title, a.id, 'chip')).join('')}</div></details>
    ${hint(chronological ? 'Estimated chronology. Events with equal ranks may overlap.' : 'In the order the reader learns what happened. Open an event to see the consequences and evidence.')}
    <div class="eventsList">${beats.map((b, i) => beatView(b, i, i === 0 && !collapsed)).join('') || hint('No events on this path yet.')}</div></div>`
  }
  let collapsed = false
  function storylines() {
    const names = unique(index.beats.map(thread))
    if (!names.includes(filterThread))
      filterThread = names.includes('consent') ? 'consent' : names[0]
    const events = index.beats.filter(b => thread(b) === filterThread)
    const label = n => (Object.hasOwn(guidingQuestions, n) ? guidingQuestions[n] : n)
    return `<div class="planner"><aside class="chapters"><div class="caps">Storylines</div><b>Follow one question</b><div>${names.map(n => mode('storyline', n + ' · ' + index.beats.filter(b => thread(b) === n).length, n, n === filterThread)).join('')}</div></aside>
   <div class="planPage flow"><div class="caps">${esc(filterThread)} · ${events.length} events</div><h1>${esc(filterThread ? label(filterThread) : 'Storylines')}</h1>
   <div class="bar">${button('newBeat', '+ Add event', events.at(-1)?.from || planId)}${button('expand', expanded ? 'Collapse all' : 'Expand all', '', 'bare')}</div>
   <div class="eventsList">${events.map((b, i) => beatView({ ...b, body: b.fields.Consequence || b.body, fields: { ...b.fields, Scene: [b.body, b.fields.Scene].filter(Boolean).join('\n\n'), Consequence: '' } }, i)).join('')}</div></div></div>`
  }
  function insights() {
    const items = scenes(),
      units = scale === 'Scenes' ? items : chaptersOf(items, book)
    const total = units.reduce((sum, x) => sum + x.words, 0),
      mean = Math.round(total / units.length),
      max = Math.max(1, ...units.map(u => u.words))
    const series = rows
      .filter(a => a.type === matrixKind)
      .map(a => ({ a, hits: units.map(u => u.mentions.get(a.id) || []) }))
      .map(x => ({ ...x, n: x.hits.reduce((n, h) => n + h.length, 0) }))
      .sort((a, b) => b.n - a.n)
    const peak = Math.max(1, ...series.flatMap(x => x.hits.map(h => h.length)))
    const selected = units.find(u => sceneKey(u) === inspect)
    const length = u => sceneLabel(u) + ' · ' + count(u.words) + ' words'
    return `<div class="sheet wide insights"><div class="between"><div><div class="caps">Manuscript · ${book.length} chapters · ${items.length} scenes</div><h1>${count(total)} words</h1></div><div class="bar">${['Chapters', 'Scenes'].map(n => mode('scale', n, n, n === scale)).join('')}</div></div>
   <h2>Pacing</h2><p class="muted">Average ${count(mean)} words per ${scale === 'Scenes' ? 'scene' : 'chapter'}. Select a bar to see where it begins.</p>
   <div class="chartScroll"><div class="wordBars" style="min-width:${units.length * 15}px"><i style="bottom:${(mean * 100) / max}%"></i>${units.map((u, i) => `<button data-do="inspect" data-v="${sceneKey(u)}" aria-label="${length(u)}" aria-pressed="${u === selected}" title="${length(u)}"><span style="height:${Math.max(1, (u.words * 100) / max)}%"></span><small>${scale === 'Chapters' ? +u.chapter : u.number === 1 ? 'Ch ' + Number(u.chapter) : ''}</small></button>`).join('')}</div></div>
   ${selected ? `<div class="between readout"><b>${length(selected)} · ${esc(book.find(c => c.id === selected.chapter).title)}</b>${launch(selected, 'Write here')}</div>` : ''}
   <div class="between"><h2>Appearance heatmap</h2><div class="bar">${['Cells', 'Timeline'].map(n => mode('heat', n, n, n === heatMode)).join('')}</div></div>
   ${hint('Darker cells have fewer mentions. Counts include each paragraph once per entry, even when a name repeats. A mention can be a memory or a conversation.')}
   <div class="tools">${types
     .filter(t => rows.some(a => a.type === t))
     .map(t => mode('matrix', t, t, t === matrixKind))
     .join('')}</div>
   <div class="heatScroll"><table class="heat ${heatMode === 'Timeline' ? 'strips' : ''}"><thead><tr><th>${esc(matrixKind)} · mentions</th>${units.map(u => `<th title="${length(u)}">${scale === 'Chapters' ? +u.chapter : +u.chapter + '.' + u.number}</th>`).join('')}</tr></thead>
   <tbody>${series
     .map(
       ({ a, hits, n }) =>
         `<tr><td>${button('open', a.title, a.id, 'bare')}<span>${n}</span></td>${hits
           .map((h, i) => {
             const u = units[i],
               label = a.title + ' · ' + sceneLabel(u) + ' · ' + h.length + ' mentions'
             return `<td><button data-do="mentions" data-v="${esc(a.id)}:${i}" aria-label="${esc(label)}" title="${esc(label)}" ${!h.length ? 'disabled' : ''} style="--level:${h.length ? 20 + Math.sqrt(h.length / peak) * 77 : 0}%">${heatMode === 'Cells' ? h.length || '·' : ''}</button></td>`
           })
           .join('')}</tr>`
     )
     .join('')}</tbody></table></div><div id="mentions"></div></div>`
  }
  function worldPage(a, linked, beats, selected) {
    const f = a.fields
    const portrait = image(a, 'placePicture')
    const section = (name, content) => (content ? [name, content] : null)
    const people = linked.filter(x => x.type === 'Character')
    const related = linked.filter(x => !['Character', 'Plot point'].includes(x.type))
    const prose = t => (t ? `<p class="prose">${esc(t)}</p>` : '')
    const parts = [
      section('Description', prose(f.Description)),
      section('History', prose(f.History)),
      section('People & machines', people.map(link).join(' ')),
      section(
        'Events',
        beats
          .map(
            x =>
              `<div class="worldEvent">${button('open', chapterName(x.from) + ' · ' + x.title, x.id, 'bare')}<p>${esc(x.fields.Scene || x.body)}</p></div>`
          )
          .join('')
      ),
      ...Object.entries(f)
        .filter(([k]) => !['Description', 'Setting', 'History'].includes(k))
        .map(([k, v]) => section(k, prose(v))),
      section('Related entries', related.map(link).join(' ')),
      section(
        'Manuscript',
        `<div class="chips">${sectionButtons(a) || hint('No chapters linked yet.')}</div>${lookAt ? button('look', 'Clear') + selected.map(passage).join('') : ''}`
      ),
      section('References', a.sources.map(passage).join('')),
    ].filter(Boolean)
    return `<div class="wiki world"><div class="caps">${esc([a.type, f.Setting].filter(Boolean).join(' · '))}</div><h1 id="wiki-top" tabindex="-1">${esc(a.title)}</h1>
   <div class="placeHead">${portrait}<div><p class="lead">${esc(a.body)}</p>${a.aliases.length ? hint('Also called ' + a.aliases.join(', ')) : ''}
   <div class="contents"><b>Contents</b>${parts.map(([k], i) => button('anchor', k, i, 'bare')).join('')}</div></div></div>
   ${parts.map(([k, html], i) => `<section><h2 tabindex="-1" id="wiki-${i}">${esc(k)}</h2>${html}</section>`).join('')}
   ${button('anchor', '↑ Back to top', 'top', 'bare')}</div>`
  }

  const nextRank = from =>
    Math.max(0, ...index.beats.filter(b => b.from === from).map(b => b.order)) + 1
  function review() {
    return `<div class="sheet">${title('Continuity review', 'These local checks find broken evidence, shared aliases, mentions before a reveal and missing links. Use Studio for questions of logic, motive and meaning.')}
 <div class="notice">${index.issues.length ? index.issues.length + ' items to review' : 'No structural issues detected. Narrative consistency still needs a reading.'}</div>
 ${index.issues.map(x => '<div class="card">' + link(index.byId.get(x.id)) + ' ' + esc(normalizeCitations(x.text)) + '</div>').join('')}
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
          k === 'Quotation ID'
            ? 'Quotation (e.g. Chapter 12, line 150)'
            : k === 'Thread'
              ? 'Storyline'
              : k === 'Scene'
                ? 'Details and stakes'
                : k,
          k === 'Quotation ID'
            ? lineName(a.fields[k] || '')
            : (a.fields[k] ?? (k === 'Thread' ? a.tags[0] : '') ?? ''),
          ['Profile', 'Personality', 'Relationships', 'History'].includes(k) ? 6 : 2
        )
      )
      .join('')
  }
  function form(a) {
    return `<form class="sheet"><div class="between"><h2>${a.id ? 'Edit article' : 'New article'}</h2>${button('cancel', 'Cancel')}</div>
 <div class="cols"><label>Type${select('type', 'Type', types, a.type)}</label><label>Status${select('status', 'Standing', statuses, a.status)}</label></div>
 ${input('title', 'Title', a.title)}${area('body', a.type === 'Plot point' ? 'What happens' : a.type === 'Scene note' ? 'Synopsis' : 'Article', a.body, 5)}
 ${input('aliases', 'Aliases · comma separated', a.aliases.join(', '), 2000)}
 <div class="cols"><label>Reveal in section${select('from', 'First reveal', [['', 'Unspecified'], ...sections], a.from)}</label>${input('when', 'Story time or date', a.when)}</div>
 <label>Story time rank · equal values can overlap<input type="number" step="any" name="order" value="${a.order}"></label>
 <div class="cols" id="fields">${fields(a)}</div>
 ${area('sources', 'Sources · one per line (e.g. Chapter 5, line 69)', a.sources.map(lineName).join('\n'), 4)}
 <details><summary>Find a source in the draft</summary>${select('findSection', 'Source chapter', sections, a.from || chapter)}<input type="search" placeholder="Find text" id="findText" aria-label="Find text"><div class="picker" id="findList"></div></details>
 <details open><summary>Connections · linked both ways</summary>${picker(a.links, a.id)}</details>
 <div class="between">${a.id ? button('remove', 'Delete article', '', 'bad') : ''}<div class="bar">${button('cancel', 'Cancel')}<button class="primary" type="submit">Apply article</button></div></div>${hint('Apply updates the workspace. Save Codex stores all changes separately from the manuscript.')}</form>`
  }
  function findSources() {
    const q = $('#findText').value.toLowerCase(),
      ps = index.sections.get($('[name=findSection]').value) || []
    $('#findList').innerHTML = ps
      .filter(p => p.text.toLowerCase().includes(q))
      .map(p => button('cite', lineName(p.key) + ' · ' + p.text.slice(0, 115), p.key, 'bare'))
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
      sources: unique(
        f
          .get('sources')
          .split(/\n|,\s*(?=\d+\.|chapter |prologue)/i)
          .map(readLine)
      ),
      fields: Object.fromEntries(
        kinds[type]
          .map(k => [k, f.get(k)])
          .filter(([k, v]) => v || ['Profile', 'Thread', 'Scene', 'Description'].includes(k))
      ),
    }
    if (a.fields['Quotation ID']) a.fields['Quotation ID'] = readLine(a.fields['Quotation ID'])
    if (
      type === 'Scene note' &&
      (!a.from ||
        !scenes().some(s => s.chapter === a.from && s.number === Number(a.fields['Scene number'])))
    ) {
      tell('Select an existing chapter and scene number.')
      return false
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
      tell('Check source lines (Chapter 9, line 96), alias lengths, or backup size.')
      return false
    }
    if (!fromStudio && a.id !== id && !clearStudio()) return false
    editing = null
    formDirty = false
    resetFilters()
    const origin = tab
    replace(next, a.id, a.id === id)
    if (
      origin === 'Plan' ||
      origin === 'Timeline' ||
      origin === 'Threads' ||
      (origin === 'Studio' && type === 'Plot point')
    ) {
      tab = origin === 'Studio' ? 'Timeline' : origin
      if (a.from) planId = a.from
      if (type === 'Plot point') filterThread = thread(a)
      render()
      const el = all('.beat').find(x => x.dataset.event === a.id)
      if (el) {
        el.open = true
        el.scrollIntoView({ block: 'center' })
      }
    }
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
      pins: unique([
        ...pins,
        ...rows.filter(a => a.type === 'Scene note' && a.from === through).map(a => a.id),
      ]),
      selection: includeSelection && through === chapter ? selection : '',
    })
  }
  const chatKey = () =>
    JSON.stringify([
      id,
      through,
      full,
      ideas,
      includeSelection,
      pins,
      includeSelection ? selection.slice(0, 4000) : '',
    ])
  const turns = () => conversations.get(chatKey()) || []
  let eventMode = false,
    engine = ask ? 'cloud' : 'local',
    chatChapter = chapter,
    chatOpen = false
  if (initialTab === 'Studio') {
    through = chapter
    id = index.beats.find(x => x.from === chapter)?.id || id
  }
  const sendLabel = () => (engine === 'cloud' ? 'Send' : engine === 'device' ? 'Send' : 'Search')
  const defaults = current => [
    current.type === 'Character'
      ? 'What does this character stand to lose?'
      : current.type === 'Location'
        ? 'Who controls access to this place?'
        : 'How could this change the balance of power?',
    'Which details contradict each other?',
    'Where does power change hands?',
  ]
  function chatPrompt() {
    const history = turns()
      .filter(t => t.engine === engine)
      .slice(-4)
      .map(t => 'Writer: ' + t.q.slice(0, 480) + '\nEarlier suggestion: ' + t.text.slice(0, 850))
      .join('\n')
    const intent = eventMode
      ? 'Suggest ONE possible plot event for ' +
        chapterTitle(chatChapter) +
        '. This is a proposal, never canon. Write exactly five plain lines with these prefixes: Title:, Action:, Stakes:, Consequence:, Question:. Make the decision and the cost specific.'
      : 'Answer the latest question directly. Distinguish manuscript evidence from ideas. Keep citations like [05.069].'
    const opening = (index.sections.get(through) || [])
      .filter(p => p.text !== '* * *')
      .slice(0, 4)
      .map(p => '[' + p.key + '] ' + p.text.slice(0, 260))
      .join('\n')
    return [history, 'Latest request: ' + question, brief().slice(0, 20500), opening, intent]
      .filter(Boolean)
      .join('\n\n')
      .slice(0, 29900)
  }
  function showReply(t) {
    return t.text
      .split(/(\b\d{2,3}\.\d{3,5}[a-z]*\b)/g)
      .map((part, i) =>
        i % 2 && index.passages.has(part) ? button('jump', lineName(part), part, 'bare') : esc(part)
      )
      .join('')
  }
  function studio() {
    const a = current()
    const label =
      engine === 'cloud'
        ? 'Send shares the prompt with OpenAI and may use hosting credits'
        : engine === 'device'
          ? 'On this device · first use may download a model'
          : 'Local search · matches manuscript passages without generating text'
    return `<div class="conversation">
    <div class="chatTop"><div class="between"><div><div class="caps">${eventMode ? 'Timeline · ' + esc(chapterName(chatChapter)) : 'Studio'}</div><h2>${esc(a.title)}</h2></div>
    <div class="bar">${button('toggleContext', chatOpen ? 'Hide context' : 'Context')}${button('newChat', 'New chat', '', 'bare')}</div></div>
    <div class="context" ${chatOpen ? '' : 'hidden'}>
    <div class="cols"><label>Subject${select(
      'subject',
      'Studio subject',
      sorted().map(x => [x.id, x.title]),
      id
    )}</label><label>Read through${select('through', 'Read through', sections, through)}</label>
    <label>Material${select(
      'mode',
      'Context',
      [
        ['full', 'Author notes + passages'],
        ['strict', 'Passages only'],
      ],
      full ? 'full' : 'strict'
    )}</label>
    <label>Focus${select('task', 'Task', Object.keys(tasks), task)}</label></div>
    ${full ? hint('Author notes may reveal later events.') + '<label class="check"><input name="idea" type="checkbox" ' + (ideas ? 'checked' : '') + '>Include ideas</label>' : ''}
    ${selection && through === chapter ? '<label class="check"><input type="checkbox" name="selection" ' + (includeSelection ? 'checked' : '') + '>Include selected words</label>' : ''}
    <details><summary>Additional articles · <span id="pinCount">${pins.length}</span></summary>${picker(pins, id)}</details>
    <details id="packet"><summary>Exact prompt · <span id="size"></span> characters</summary><pre class="brief"></pre></details>
    <div class="bar">${button('copy', 'Copy prompt')}${button('open', 'Read article', id, 'bare')}</div>
    <details><summary>Use an external reply</summary>${area('response', 'Paste a reply or write a note', answer, 3)}${button('keep', 'Save as idea')}${button('pasteBeat', 'Review as event')}</details>
    </div></div>
    <div class="chatLog" role="log" aria-live="polite">
    ${
      !turns().length && !working
        ? `<div class="starters"><h1>${eventMode ? 'What changes next?' : engine === 'local' ? 'Find a passage' : 'What are you working through?'}</h1>
    <p class="muted">${eventMode ? 'Describe the choice or conflict. You can revise the proposal before adding it.' : esc(chapterName(through)) + ' and earlier · ' + (full ? 'with author notes' : 'passages only')}</p>
    ${(engine === 'local' ? [a.title, 'home help', 'observer'] : defaults(a)).map(x => button('prompt', x, x, 'bare')).join('')}</div>`
        : ''
    }
    ${turns()
      .map(
        (
          t,
          i
        ) => `<div class="userText">${esc(t.q)}</div><div class="reply"><div class="caps">${t.engine === 'local' ? 'Manuscript matches' : 'Studio · suggestion'}</div><div class="replyText">${showReply(t)}</div>
    <div class="bar">${button('saveTurn', 'Save as idea', i, 'bare')}${button('eventTurn', t.engine === 'local' ? 'Draft event from sources' : 'Review as event', i, 'bare')}</div></div>`
      )
      .join('')}
    ${working ? `<div class="userText">${esc(question)}</div><p role="status">Reading the manuscript…</p>` : ''}</div>
    <div class="composer"><div class="bar">${mode('chatType', 'Discuss', 'chat', !eventMode)}${mode('chatType', 'Propose event', 'event', eventMode)}
    ${eventMode ? select('eventChapter', 'Event chapter', sections, chatChapter) : ''}
    ${ask || device ? select('engine', 'Reply with', [...(ask ? [['cloud', 'OpenAI']] : []), ...(device ? [['device', 'On device']] : []), ['local', 'Passage search']], engine) : ''}</div>
    <div class="composeBox"><textarea aria-label="Message" name="question" maxlength="2500" rows="2" placeholder="${engine === 'local' ? 'Search names or phrases…' : 'Ask about the story…'}">${esc(question)}</textarea>${button('send', sendLabel(), '', 'primary')}</div>
    <small>${esc(label)}. ${!ask && !device ? 'AI unavailable here. Context has a copyable prompt.' : 'Save ideas to keep them after closing the desk.'}</small></div></div>`
  }
  function refreshBrief() {
    const prompt = chatPrompt()
    $('.brief').textContent = prompt
    $('#size').textContent = count(prompt.length)
  }
  function localPassages() {
    const r = question.toLowerCase().match(/[\p{L}\d’']+/gu) || []
    const terms = unique(
      r.filter(
        x =>
          x.length > 2 &&
          ![
            'the',
            'and',
            'who',
            'how',
            'what',
            'does',
            'this',
            'which',
            'when',
            'that',
            'with',
            'from',
            'about',
          ].includes(x)
      )
    )
    const allowed = new Set(book.slice(0, book.findIndex(c => c.id === through) + 1).map(c => c.id))
    const result = [...index.passages.values()]
      .filter(p => allowed.has(p.chapter))
      .map(p => {
        const text = p.text.toLowerCase()
        const score =
          (text.includes(question.trim().toLowerCase()) ? 20 : 0) +
          terms.filter(w => text.includes(w)).length
        return { p, score }
      })
      .filter(x => x.score)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
    return (
      result.map(({ p }) => p.key + '  ' + p.text).join('\n\n') ||
      'No matching lines through ' +
        chapterName(through) +
        '. Try a name, an object or an exact phrase.'
    )
  }
  async function sendChat() {
    if (!question.trim()) return $('[name=question]').focus()
    const prompt = chatPrompt(),
      key = chatKey(),
      prior = turns()
    working = true
    chatOpen = false
    render()
    main.inert = true
    let session,
      err = ''
    try {
      let text
      if (engine === 'local') text = localPassages()
      else if (engine === 'cloud') text = await ask(prompt)
      else {
        session = await globalThis.LanguageModel.create()
        text = await session.prompt(prompt)
      }
      if (!text?.trim()) throw Error('Empty response.')
      conversations.set(key, [...prior, { q: question, text, engine, chapter: chatChapter }])
      question = ''
    } catch (e) {
      err = e.message + ' Your message is here to retry.'
    } finally {
      session?.destroy()
      working = false
      main.inert = false
      render()
      tell(err)
      $('[name=question]').focus({ preventScroll: true })
    }
  }
  function draftFrom(t, asBeat) {
    if (!t.text.trim()) return tell('Add your notes first.')
    const a = article(asBeat ? 'Plot point' : 'Article')
    const extract = name =>
      t.text
        .replaceAll('**', '')
        .match(new RegExp('^' + name + ':\\s*(.+)$', 'im'))?.[1]
        ?.trim()
    const action = extract('Action')
    a.title = (extract('Title') || t.q || current().title).slice(0, 140)
    a.from = t.chapter
    a.links = [id]
    a.sources = unique(t.text.match(/\b\d{2,3}\.\d{3,5}[a-z]*\b/g) || [])
      .filter(k => index.passages.has(k))
      .slice(0, 50)
    a.body = (asBeat && action ? action : [t.q, t.text].join('\n\n')).slice(0, 24000)
    if (asBeat) {
      a.fields = {
        Scene: extract('Stakes') || '',
        Consequence: extract('Consequence') || '',
        Question: extract('Question') || '',
        Thread: current().type === 'Plot point' ? thread(current()) : '',
      }
      a.order = nextRank(a.from)
    }
    start(a)
    formDirty = true
    nav()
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
        Plan: plan,
        Insights: insights,
        Timeline: timeline,
        Threads: storylines,
        Review: review,
        Studio: studio,
        Backup: backup,
      }[tab]()
      if (tab === 'Studio') {
        refreshBrief()
        $('.chatLog').scrollTop = $('.chatLog').scrollHeight
      }
    }
    main.scrollTop = 0
    if (tab === 'Threads' && !editing)
      $('.chapters [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if (tab === 'Plan' && !editing) {
      $('.chapters [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      if (focusScene > 1)
        root.getElementById('plan-' + focusScene)?.scrollIntoView({ block: 'start' })
    }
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
    if (!newId) conversations.clear()
    resetFilters()
    const updated = expandStory(withProfiles(next), article)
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
    if (p) jump(p.chapter, p.text, p.index)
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
    if (key === 'writeAt') {
      if (dirty) {
        if (!confirm('Save your Codex changes before opening the draft?')) return
        await persist()
        if (dirty) return
      }
      return leave(index.passages.get(v) || { chapter: v, text: '' })
    }
    if (key === 'planChapter') {
      planId = v
      focusScene = 1
      render()
      return
    }
    if (key === 'note' || key === 'sceneBeat') {
      const s = scenes().find(x => sceneKey(x) === v)
      const a = article(key === 'note' ? 'Scene note' : 'Plot point')
      a.from = s.chapter
      if (key === 'note') {
        a.fields = { 'Scene number': String(s.number) }
        a.title = scenePreview(s).title
        a.body = scenePreview(s).body
      } else a.order = nextRank(a.from)
      a.sources = s.ps[0] ? [s.ps[0].key] : []
      a.links = [...s.mentions.keys()]
        .filter(k => ['Character', 'Location'].includes(index.byId.get(k).type))
        .slice(0, 12)
      focusScene = s.number
      start(a)
      return
    }
    if (key === 'editAny') return start(index.byId.get(v))
    if (key === 'newBeat') {
      const a = article('Plot point')
      a.from = v
      a.order = nextRank(v)
      if (person && tab === 'Timeline') a.links = [person]
      if (tab === 'Threads') a.fields.Thread = filterThread
      start(a)
      return
    }
    if (key === 'expand') {
      expanded = !expanded
      collapsed = !expanded
      all('.beat').forEach(el => (el.open = expanded))
      $('[data-do=expand]').textContent = expanded ? 'Collapse all' : 'Expand all'
      return
    }
    if (key === 'person') {
      person = v
      render()
      return
    }
    if (key === 'storyline') {
      filterThread = v
      render()
      return
    }
    if (key === 'scale') {
      scale = v
      inspect = ''
      render()
      return
    }
    if (key === 'inspect' || key === 'matrix' || key === 'heat') {
      const scroll = main.scrollTop,
        x = $('.chartScroll').scrollLeft
      if (key === 'inspect') inspect = v
      if (key === 'matrix') matrixKind = v
      if (key === 'heat') heatMode = v
      render()
      main.scrollTop = scroll
      $('.chartScroll').scrollLeft = x
      return
    }
    if (key === 'mentions') {
      const [who, n] = v.split(':'),
        items = scenes(),
        unit = (scale === 'Scenes' ? items : chaptersOf(items, book))[Number(n)]
      $('#mentions').innerHTML =
        `<h2>${esc(index.byId.get(who).title)} · ${sceneLabel(unit)}</h2>${unit.mentions.get(who).map(ref).join('')}`
      $('#mentions').scrollIntoView({ block: 'start' })
      return
    }
    if (['discuss', 'suggest', 'planChat'].includes(key)) {
      if (!clearStudio()) return
      const beat = key === 'discuss' ? index.byId.get(v) : index.beats.find(x => x.from === v)
      if (beat) id = beat.id
      chatChapter = key === 'discuss' ? beat.from : v
      through = chatChapter
      eventMode = key === 'suggest'
      chatOpen = false
      tab = 'Studio'
      task = 'Brainstorm'
      if (eventMode && engine !== 'local')
        question = 'What could force a difficult choice in ' + chapterTitle(chatChapter) + '?'
      render()
      return
    }
    if (key === 'toggleContext') {
      chatOpen = !chatOpen
      $('.context').hidden = !chatOpen
      $('[data-do=toggleContext]').textContent = chatOpen ? 'Hide context' : 'Context'
      return
    }
    if (key === 'chatType') {
      eventMode = v === 'event'
      if (eventMode) task = 'Brainstorm'
      render()
      return
    }
    if (key === 'newChat') {
      if (
        (turns().length || question || answer) &&
        !confirm('Clear this chat? Saved ideas will remain.')
      )
        return
      conversations.delete(chatKey())
      question = answer = ''
      render()
      return
    }
    if (key === 'prompt') {
      question = v
      $('[name=question]').value = v
      refreshBrief()
      $('[name=question]').focus()
      return
    }
    if (key === 'send') return sendChat()
    if (key === 'eventTurn' || key === 'saveTurn')
      return draftFrom(turns()[+v], key === 'eventTurn')
    if (key === 'pasteBeat' || key === 'keep')
      return draftFrom({ text: answer, q: question, chapter: chatChapter }, key === 'pasteBeat')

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
      el.value = unique([...el.value.split('\n'), lineName(v)]).join('\n')
      formDirty = true
      nav()
      tell('Linked ' + lineName(v))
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
    if (key === 'jump') {
      if (dirty) {
        if (!confirm('Save Codex changes before opening this passage?')) return
        await persist()
        if (dirty) return
      }
      return leave(index.passages.get(v))
    }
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
      chatOpen = eventMode = false
      chatChapter = current().from || chapter
      tab = 'Studio'
      render()
      return
    }
    if (key === 'copy') {
      try {
        await navigator.clipboard.writeText(chatPrompt())
        tell('Brief copied. Paste it into your preferred chat.')
      } catch {
        $('.context').hidden = false
        chatOpen = true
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
  root.addEventListener('keydown', e => {
    if (
      e.target.name === 'question' &&
      e.key === 'Enter' &&
      !e.shiftKey &&
      !e.isComposing &&
      matchMedia('(pointer:fine)').matches
    ) {
      e.preventDefault()
      act('send', '').catch(err => tell(err.message))
    }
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
      case 'engine':
        engine = v
        break
      case 'eventChapter':
        chatChapter = v
        break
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
        if (device && tab === 'Studio' && !editing && !working && host.isConnected && !question) {
          if (!ask) engine = 'device'
          render()
        } else if (device && !ask && !question) engine = 'device'
      })
      .catch(() => {})
}

export function writingNotes(book, lines, guide, rows) {
  const baseline = rows || seed(guide, {})
  if (!validate(baseline)) return []
  const index = indexStory(baseline, book, lines)
  return sceneIndex(index).map(s => ({
    ...scenePreview(s),
    chapter: s.chapter,
    number: s.number,
    people: [...s.mentions.keys()]
      .map(id => index.byId.get(id))
      .filter(a => ['Character', 'Location'].includes(a.type))
      .slice(0, 5)
      .map(a => a.title),
  }))
}
