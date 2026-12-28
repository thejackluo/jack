'use strict'
const start = () => ({
  keepsakes: [],
  traces: [],
  id: 'open',
  step: 0,
  seen: [],
  loc: 'basement',
  then: 0,
  unlocked: [],
  log: [],
  hints: 0,
  chip: [],
  round: 0,
  records: [],
})
let state = { ...start(), ...get('case', {}) }
if (
  !(state.id in scenes) &&
  ![
    'field0',
    'field1',
    'field2',
    'field3',
    'field4',
    'transfer',
    'canvas',
    'shelf',
    'forecast',
    'ferry',
    'radio',
    'choice',
    'final',
  ].includes(state.id)
)
  state = start()
const game = $('#game'),
  points = $('#points'),
  field = $('#field'),
  eventBox = $('#event'),
  talk = $('#dialogue')
let autoTimer = 0,
  auto = false,
  background = '',
  glimpse = null,
  once = false,
  radioTimers = [],
  lastScene = null
const notes = () => state.seen.map(k => [k, ...clues[k]])
const saveGame = () => {
  if (!put('case', state) && !once) {
    once = true
    toast('Storage unavailable. Keep this page open to retain your progress.')
  }
}
const currentCase = () => cases[Number(state.id.slice(5))]
const opening = {
  ...Object.fromEntries(Object.entries(sectionOf).map(([id, ch]) => [id, ch.n + ' · ' + ch.title])),
  field2: 'The cat in the kitchen',
  field3: 'The missing street',
  field4: 'The impound list',
  field0: 'The missing seconds',
  field1: 'An impossible August',
  transfer: 'The hotel ticket',
  radio: 'Heavy Weather',
  line: 'The second player',
  choice: 'One call',
  hand: 'A table by the door',
  send: 'The correction desk',
  keep: 'Paid in full',
  final: 'Last orders',
}
function actorName(beat) {
  return beat.hidden ? 'The girl' : beat.who[0] === 'y' ? 'Yumi' : cast[beat.who[0]]?.[0] || ''
}
function beatText(beat) {
  if (beat.memory == null) return beat.line
  return canvasNotes[state.sketch || 'empty'][beat.memory]
}
function titleState() {
  const resume = !!(state.step || state.id !== 'open')
  $('#play span').textContent = resume ? 'Continue playing' : 'Play visual novel'
  $('#saveInfo').innerHTML = resume
    ? esc(opening[state.id]) + ' · <button data-action="reset">Start over</button>'
    : ''
}
titleState()
$('#play').onclick = () => {
  show('game')
  wakeMusic()
  draw()
}
// Switch paintings on rotation, including during a half-exposed memory.
function paint(box) {
  const place = box.dataset.where
  const base = box.querySelector('.now')
  const memory = box.querySelector('.past')
  base.onload = pan
  if (memory) memory.onload = pan
  base.src = sceneArt(place)
  if (memory) memory.src = sceneArt(place + '-then')
  box.style.setProperty('--wash', `url("${base.src}")`)
}
function frameDialogue() {
  if (view !== 'game' || talk.hidden) return
  const edge = Math.round(
    $('#speak').getBoundingClientRect().top - game.getBoundingClientRect().top
  )
  if (edge > 0) game.style.setProperty('--picture-height', edge + 'px')
}
new ResizeObserver(frameDialogue).observe($('#speak'))
portraitCover.addEventListener('change', () => {
  $$('#scenery .scene').forEach(paint)
  pan()
})
window.addEventListener('resize', frameDialogue)
function stage(place, past, cue, insert = '') {
  const [name, now, then, defaultCue] = places[place]
  const storyBeat = scenes[state.id]?.[state.step]
  const still = storyBeat?.ref ? !!storyBeat.still :
    past < 0.5 && ['road', 'park', 'double', 'wall', 'school'].includes(place)
  game.dataset.still = String(still)
  game.dataset.tone =
    ['white', 'hand', 'threshold'].includes(place) || (place === 'road' && past >= 0.5)
      ? 'ink'
      : ['shop', 'wall', 'lane'].includes(place)
        ? 'ember'
        : ['lamp', 'basement'].includes(place)
          ? 'glass'
          : ['tide', 'beach', 'hotel', 'end'].includes(place)
            ? 'sea'
            : 'paper'
  const key = place + '-' + (state.id.startsWith('field') ? 'field' : 'story') + insert
  const host = $('#scenery')
  if (key !== background) {
    background = key
    host.querySelectorAll('.scene').forEach(el => {
      el.classList.add('out')
      if (reduce.matches || el.previousElementSibling) el.remove()
      else setTimeout(() => el.remove(), 1400)
    })
    const box = document.createElement('div')
    box.className = 'scene'
    box.dataset.where = place
    const base = new Image()
    base.alt = ''
    base.className = 'now'
    box.append(base)
    if (
      [
        'park',
        'beach',
        'basement',
        'room',
        'shop',
        'kitchen',
        'wall',
        'road',
        'lane',
        'cafe',
      ].includes(place)
    ) {
      const second = new Image()
      second.alt = ''
      second.className = 'past'
      box.append(second)
    }
    paint(box)
    if ((place === 'room' || place === 'kitchen') && state.id.startsWith('field')) {
      const cat = new Image()
      cat.src = art('obj2')
      cat.alt = ''
      cat.className = 'foundCat'
      box.append(cat)
      if (place === 'kitchen') {
        const note = new Image()
        note.className = 'fridgeNote'
        note.src = art('obj13')
        note.alt = ''
        box.append(note)
      }
    }
    if (place === 'park' && state.id.startsWith('field')) {
      const pc = new Image()
      pc.className = 'guestComputer'
      pc.src = art('obj8')
      pc.alt = ''
      box.append(pc)
    }
    if (insert) {
      const plate = new Image()
      plate.src = art(insert)
      plate.className = 'insert'
      plate.alt = insertDescriptions[insert] || ''
      plate.dataset.still = insert
      box.classList.add('detailShot')
      box.append(plate)
    }
    host.append(box)
  }
  host.lastElementChild.style.setProperty('--past', past)
  const unnamed = state.id === 'open' && place === 'tide'
  $('#place').textContent = unnamed ? 'Rising water' : name
  $('#era').textContent = past > 0.03 && past < 0.97 ? 'Between years' : past >= 0.97 ? then : now
  if (unnamed) $('#era').textContent = 'No clock'
  discover($('#place').textContent + ' · ' + $('#era').textContent, sectionOf[state.id]?.n || '')
  const track =
    cue === 'hush'
      ? active
      : cue || (past >= 0.5 && !['road', 'lane', 'cafe'].includes(place) ? 'salt' : defaultCue)
  const level = still ? 0 :
    (cue === 'hush' ? 0.06 : ['white', 'hand', 'threshold'].includes(place) ? 0.32 : 0.81) *
    (1 - 0.91 * Math.sin(Math.PI * past) ** 4)
  const bed = still ? null : storyBeat?.ref ? storyBeat.ambience : roomSound(place, past >= 0.5)
  const layer = still ? null : storyBeat?.layer || null
  if (track !== active || musicGain !== level || bed !== air || layer !== secondAir) {
    secondAir = layer
    air = bed
    changeTrack(track, level)
  }
}
function stopAuto() {
  clearTimeout(autoTimer)
  auto = false
  $('#auto').textContent = 'Auto'
  $('#auto').setAttribute('aria-pressed', 'false')
}
function runAuto() {
  clearTimeout(autoTimer)
  if (auto && !talk.hidden && !modal.open) {
    $('#auto').textContent = 'Pause'
    $('#auto').setAttribute('aria-pressed', 'true')
    const speakNext = () => {
      if (!auto || modal.open) return
      if (takes.active()) autoTimer = setTimeout(speakNext, 180)
      else advance()
    }
    autoTimer = setTimeout(
      speakNext,
      Math.max(2600, 1200 + $('#words').textContent.split(/\s+/).length * 320)
    )
  }
}
$('#auto').onclick = () => {
  if (auto) stopAuto()
  else {
    auto = true
    runAuto()
  }
}
function enter(id, step = 0) {
  stopAuto()
  dismiss()
  state.id = id
  state.step = step
  state.hints = 0
  clearInterval(glimpse)
  if (id === 'radio') state.round = 0
  if (id.startsWith('field')) {
    state.loc = currentCase().sites[0]
    state.then = 0
    state.chip = []
  }
  if (!state.unlocked.includes(id)) state.unlocked.push(id)
  draw()
}
function draw(continuous = false) {
  if (!scenes[state.id] || continuous !== true) takes.stop()
  if (!scenes[state.id]) saveGame()
  game.classList.remove('clean', 'investigate', 'decision')
  talk.hidden = field.hidden = eventBox.hidden = true
  if (!scenes[state.id]) {
    $('#sprites').replaceChildren()
    lastScene = null
  }
  radioTimers.forEach(clearTimeout)
  radioTimers = []
  if (scenes[state.id]) {
    const beat = scenes[state.id][state.step]
    if (!beat) {
      enter('open')
      return
    }
    const { place, past, cue, who, line } = beat
    stage(place, +past, cue, beat.insert)
    talk.hidden = false
    const actor = cast[who[0]]
    perform(beat, Number(sectionOf[state.id]?.n || 0))
    const ch = sectionOf[state.id]
    $('#chapterJump').textContent = ch?.n || 'Fin'
    $('#chapterJump').title = ch?.title || 'Chapters'
    $('#who').textContent = beat.heading || actorName(beat)
    $('#who').hidden = !actor && !beat.heading
    $('#speak').classList.toggle('chapterBeat', !!beat.heading)
    $('#prev').disabled = !state.step
    $('#progressDots').innerHTML =
      `<span style="width:${(100 * (state.step + 1)) / scenes[state.id].length}%"></span>`
    $('#speak').classList.toggle('thought', !actor)
    const mark = state.id + '.' + state.step
    if (state.log.at(-1) !== mark) {
      if (state.log.length >= 200) state.log.shift()
      state.log.push(mark)
    }
    saveGame()
    const hasVoice = !!localJapan[clipFor(beat, mark)]
    const replay = $('#replayLine')
    replay.hidden = !(hasVoice || beat.fxKey || oneShots[mark])
    replay.title = hasVoice ? 'Replay Japanese dialogue' : 'Replay sound effect'
    replay.setAttribute('aria-label', replay.title)
    takes.tap(continuous === true)
    runAuto()
    return
  }
  stopAuto()
  if (state.id.startsWith('field')) {
    game.classList.add('investigate')
    field.hidden = false
    survey()
    return
  }
  game.classList.add('decision')
  eventBox.hidden = false
  if (state.id === 'transfer') transfer()
  if (state.id === 'radio') radio()
  if (state.id === 'choice') decide()
  if (state.id === 'canvas') drawCanvas()
  if (interludes[state.id]) interlude()
  if (state.id === 'final') finale()
}
function advance() {
  if (view !== 'game' || modal.open || talk.hidden) return
  if (game.classList.contains('clean')) {
    game.classList.remove('clean')
    return
  }
  if (state.step + 1 < scenes[state.id].length) {
    state.step++
    draw(true)
    return
  }
  if (endings[state.id] || state.id === 'c14') {
    state.ending = state.id === 'c14' ? 'hand' : state.id
    if (!state.records.includes(state.ending)) state.records.push(state.ending)
    enter('final')
  } else enter(nextScene[state.id])
}
$('#speak').onclick = advance
$('#prev').onclick = () => {
  stopAuto()
  if (state.step > 0) {
    state.step--
    draw()
  }
}
actions.hide = () => {
  stopAuto()
  game.classList.toggle('clean')
}
game.addEventListener('click', e => {
  if (game.classList.contains('clean') && !e.target.closest('button'))
    game.classList.remove('clean')
  else if (!talk.hidden && e.target === talk) advance()
})
function survey() {
  const c = currentCase()
  points.replaceChildren()
  for (const [key, [place, then, x, y, , title]] of Object.entries(clues)) {
    if (place !== state.loc) continue
    const b = document.createElement('button')
    b.style.left = x + '%'
    b.style.top = y + '%'
    b.dataset.side = then
    b.dataset.clue = key
    b.setAttribute('aria-label', 'Inspect ' + title)
    const seen = state.seen.includes(key)
    b.className = seen ? 'found' : ''
    b.innerHTML = seen ? icon('check') : '<span></span>'
    b.onclick = () => collect(key)
    points.append(b)
  }
  $('#goal').textContent = c.goal
  $('#evidence').textContent = 'Notes · ' + state.seen.length
  $('#solve').classList.toggle(
    'ready',
    c.pair.every(k => state.seen.includes(k))
  )
  setTime(state.then)
  pan()
}
// Anchor percentages refer to each portrait or landscape painting before fitting.
// The frame and both eras have the same bounds, including during a drag.
const portraitPins = {
  name: [13, 66],
  tower: [24, 48],
  switch: [27, 60],
  form: [42, 38],
  desk: [13, 64],
  card: [78, 68],
  queue: [28, 53],
  axle: [79, 65],
  repair: [47, 74],
  flour: [35, 54],
  purse: [50, 78],
  clasp: [19, 76],
  latch: [91, 35],
  doodle: [26, 86],
  straw: [65, 76],
  seam: [66, 85],
  ball: [39, 48],
  wire: [61, 56],
  glue: [24, 54],
  pole: [27, 19],
  frame: [59, 57],
  photo: [78, 79],
  ticket: [84, 64],
  soda: [25, 62],
  film: [64, 63],
}
function pan() {
  if (field.hidden || view !== 'game') return
  for (const b of points.children) {
    const id = b.dataset.clue
    const tall = portraitCover.matches
    let [x, y] = tall ? portraitPins[id] : clues[id].slice(2, 4)
    // Locate the point on the actual painted rectangle, accounting for letterboxing.
    // The two eras in this one frame can have slightly different aspect ratios.
    const sprite = $('#scenery .scene:last-child ' + (clues[id][1] ? '.past' : '.now'))
    if (sprite?.naturalWidth && points.clientWidth && points.clientHeight) {
      const ratio =
        sprite.naturalWidth / sprite.naturalHeight / (points.clientWidth / points.clientHeight)
      x = 50 + (x - 50) * Math.min(ratio, 1)
      y = 50 + (y - 50) * Math.min(1 / ratio, 1)
    }
    b.style.left = 'clamp(23px, ' + x + '%, calc(100% - 23px))'
    b.style.top = 'clamp(23px, ' + y + '%, calc(100% - 23px))'
  }
}
window.addEventListener('resize', pan)
function setTime(t) {
  state.then = t
  $('#time').value = t * 100
  stage(state.loc, t)
  $$('[data-era]').forEach(b =>
    b.setAttribute('aria-pressed', String(Math.abs(t - Number(b.dataset.era)) < 0.04))
  )
  $$('[data-side]').forEach(b => {
    b.hidden = Math.abs(t - Number(b.dataset.side)) > 0.2001
  })
  const c = currentCase()
  expose(t)
  if (t >= 0.4 && t <= 0.6) $('#goal').textContent = 'Someone else is here.'
  else if (t > 0.2 && t < 0.8) $('#goal').textContent = 'Hold halfway to follow the sound.'
  else if (state.loc === 'park' && state.seen.includes('purse') && state.seen.includes('photo'))
    $('#goal').textContent = 'The cottage is open. Travel to the coast.'
  else if (state.loc === 'room' && state.seen.includes('purse') && !state.seen.includes('photo'))
    $('#goal').textContent = 'Take the key to Kare Park. Look in the past.'
  else if (c.pair.every(k => state.seen.includes(k)))
    $('#goal').textContent = 'You can connect the evidence now.'
  else $('#goal').textContent = c.goal
}
function shift(t) {
  clearInterval(glimpse)
  const from = state.then,
    begin = performance.now()
  if (reduce.matches) {
    setTime(t)
    saveGame()
    return
  }
  glimpse = setInterval(() => {
    if (field.hidden || view !== 'game') {
      clearInterval(glimpse)
      return
    }
    const p = Math.min(1, (performance.now() - begin) / 930)
    setTime(from + (t - from) * (0.5 - 0.5 * Math.cos(p * Math.PI)))
    if (p === 1) {
      clearInterval(glimpse)
      setTime(t)
      saveGame()
    }
  }, 24)
}
$('#time').oninput = e => {
  clearInterval(glimpse)
  setTime(+e.target.value / 100)
}
$('#time').onchange = saveGame
$$('[data-era]').forEach(b => (b.onclick = () => shift(+b.dataset.era)))
function collect(k, fromBook = false) {
  if (!fromBook) {
    clearInterval(glimpse)
    if (!state.seen.includes(k)) {
      state.seen.push(k)
      knock()
      saveGame()
    }
    survey()
  }
  const [p, t, , , image, title, desc, who, quote] = clues[k]
  discover(title + ' ' + desc + ' ' + quote + ' ' + cast[who[0]][0], '')
  panel(
    title,
    `<img class="itemArt evidenceArt" src="${art(typeof image === 'number' ? 'obj' + image : image)}" alt="">
    <p class="muted">${places[p][0]} · ${places[p][1 + t]}</p>
    <p>${desc}</p><p class="aside"><small class="small">${cast[who[0]][0]}</small><br>“${quote}”${listenTo('item-' + k)}</p>
    <div class="line"><button class="soft" data-action="notes">${icon('book')} Notes</button>
    <button class="ink" data-action="dismiss">Return ${icon('right')}</button></div>`
  )
  if (!fromBook) hearDiscovery()
}
actions.map = () => {
  panel(
    'Cross over',
    `<p class="muted">You can return to any open location and visit both years.</p><div class="tiles">${currentCase()
      .sites.map(p => {
        const available = p !== 'beach' || ['purse', 'photo'].every(k => state.seen.includes(k))
        const pool = Object.keys(clues).filter(k => clues[k][0] === p)
        return `<button class="tile" data-move="${p}" ${available ? '' : 'disabled'}><img alt="" src="${art(p)}"><span>${places[p][0]}<small>${available ? (p === state.loc ? 'Here · ' : '') + pool.filter(k => state.seen.includes(k)).length + ' / ' + pool.length + ' notes' : 'Find the purse and the bicycle photo'}</small></span></button>`
      })
      .join('')}</div>`,
    true
  )
  $$('[data-move]').forEach(
    b =>
      (b.onclick = () => {
        clearInterval(glimpse)
        state.loc = b.dataset.move
        state.then = 0
        dismiss()
        draw()
      })
  )
}
actions.notes = () => {
  panel(
    'Field notes',
    keptRecords() +
      traceNotes() +
      (notes()
        .map(
          ([k, p, t, , , im, title]) =>
            `<button class="row" data-note="${k}"><img src="${art(typeof im === 'number' ? 'obj' + im : im)}" alt=""><span>${title}<small>${places[p][0]} · ${t ? 'Past' : 'Now'}</small></span>${icon('right')}</button>`
        )
        .join('') || '<p>Inspect a glint to keep a record of what you find.</p>')
  )
  $$('[data-note]').forEach(b => (b.onclick = () => collect(b.dataset.note, true)))
}
actions.hint = () => {
  const hints = currentCase().hints
  panel(
    'A nudge',
    `<p>${hints[state.hints]}</p><div class="line"><button class="soft" data-action="dismiss">Back</button>${state.hints < hints.length - 1 ? '<button class="ink" id="moreHint">Another hint</button>' : ''}</div>`
  )
  if ($('#moreHint'))
    $('#moreHint').onclick = () => {
      state.hints++
      actions.hint()
    }
}
actions.case = () => {
  const c = currentCase(),
    items = c.items.filter(k => state.seen.includes(k))
  panel(
    c.title,
    `<p class="muted">Select two records that belong together. ${items.length} of ${c.items.length} possible records found.</p>${items.map(k => `<button class="row evidence" data-pin="${k}" aria-pressed="${state.chip.includes(k)}"><img alt="" src="${art(typeof clues[k][4] === 'number' ? 'obj' + clues[k][4] : clues[k][4])}"><span>${clues[k][5]}<small>${clues[k][6]}</small></span>${icon('check')}</button>`).join('')}
    ${c.answer ? `<label class="line">${c.question}<input type="number" inputmode="numeric" id="seconds" placeholder="sec" min="0" max="999"></label>` : ''}
    <p id="feedback" aria-live="polite"></p>
    <div class="line"><button class="soft" data-action="hint">A hint</button><button id="submitCase" class="ink">Test connection</button></div>`,
    true
  )
  $$('[data-pin]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.pin
        state.chip = state.chip.includes(k)
          ? state.chip.filter(c => c !== k)
          : state.chip.slice(-1).concat(k)
        $$('[data-pin]').forEach(s =>
          s.setAttribute('aria-pressed', state.chip.includes(s.dataset.pin))
        )
        saveGame()
      })
  )
  $('#submitCase').onclick = () => {
    let msg = ''
    if (state.chip.length !== 2)
      msg = 'Choose two records first. Travel or cross into the past to find more.'
    else if (!c.pair.every(k => state.chip.includes(k)))
      msg = c.miss
        ? c.miss
        : c.answer
          ? 'You need the time on the first order and a record of physical contact.'
          : 'Find evidence from both sides of the shoreline. What was standing in August?'
    else if (c.answer && Number($('#seconds').value) !== c.answer)
      msg =
        'The timer started before the first receipt. Measure from the first order to contact, across the minute.'
    if (msg) {
      $('#feedback').textContent = msg
      $('#feedback').scrollIntoView({ block: 'nearest' })
      return
    }
    enter(nextScene[state.id])
  }
}

const calls = [
  [0, 1],
  [1, 0],
  [0, 0],
  [1, 1],
]
function radio() {
  stage('lamp', 0, 'street')
  state.signals ||= [calls[0], calls[1 + Math.floor(Math.random() * 3)]]
  saveGame()
  const gaps = state.signals[state.round]
  const labels = gaps.map(i => (i ? 'long' : 'short'))
  const description = labels.join(' · ')
  const times = [0, gaps[0] ? 1.005 : 0.255, (gaps[0] ? 1.005 : 0.255) + (gaps[1] ? 1.005 : 0.255)]
  eventBox.innerHTML = `<section class="eventCard transmitter"><span class="small kicker">Heavy Weather &nbsp; / &nbsp; ${state.round + 1} of 2</span><h2>The second player</h2>
  <div class="pulses" aria-label="Incoming gaps, ${description}"><i></i><span style="flex:${1 + gaps[0] * 2}">${labels[0]}</span><i></i><span style="flex:${1 + gaps[1] * 2}">${labels[1]}</span><i></i></div>
  <p>The boat sends three knocks. Reply with the two gaps in reverse, so the sailor knows you’re not an echo.</p>
  <div class="line"><button class="soft" id="replay">${icon('audio')}Replay</button><span id="reply" aria-live="polite">Choose the first gap</span></div>
  <div class="buttons"><button id="short" class="ink">Short gap</button><button id="long" class="ink">Long gap</button></div></section>`
  const play = () => {
    radioTimers.forEach(clearTimeout)
    knock(times)
    $$('.pulses i').forEach((lamp, i) => {
      lamp.classList.remove('lit')
      radioTimers.push(setTimeout(() => lamp.classList.add('lit'), times[i] * 1000 + 15))
    })
  }
  play()
  $('#replay').onclick = play
  const reply = []
  ;['short', 'long'].forEach(
    (s, i) =>
      ($('#' + s).onclick = () => {
        reply.push(i)
        knock()
        if (reply.length === 1) {
          $('#reply').textContent = s + ' · …'
          return
        }
        if (reply[0] !== gaps[1] || reply[1] !== gaps[0]) {
          $('#reply').textContent = 'Echo. Try both gaps again.'
          reply.length = 0
          return
        }
        if (!state.round) {
          state.round = 1
          draw()
        } else enter(nextScene.radio)
      })
  )
}
function decide() {
  stage('shop', 0)
  eventBox.innerHTML = `<section class="eventCard"><span class="small kicker">Booth three · One call</span><h2>Whose turn is it?</h2><p>The till can hold one line open. What do you send through before the shutter goes up?</p>
  <button class="choice" data-ending="keep">Return to the beach and apologise.</button>
  <button class="choice" data-ending="send">Use the call to prove the chairs still answer first.</button>
  <button class="choice" data-ending="hand">Give Yumi both ends of the switch.</button></section>`
  $$('[data-ending]').forEach(
    b =>
      (b.onclick = () => enter(b.dataset.ending === 'hand' ? nextScene.choice : b.dataset.ending))
  )
}
function finale() {
  const [name, note, artName] = endings[state.ending]
  stage(
    artName === 'beach-then' ? 'beach' : artName === 'shop-then' ? 'shop' : artName,
    +artName.endsWith('-then'),
    'table'
  )
  eventBox.innerHTML = `<section class="eventCard"><span class="small kicker">${state.records.length} / 3 endings · Last Orders</span><h2>${name}</h2><p>${note}</p>
   <button class="choice" id="coda">Read the book’s coda · Sundays ${icon('book')}</button>
   <button class="choice" id="rewind">Revisit the last choice ${icon('history')}</button>
   <div class="line"><button data-action="home">Title screen</button><button data-action="music">The score ${icon('music')}</button></div></section>`
  $('#rewind').onclick = () => enter('choice')
  if (state.traces.length === Object.keys(scraps).length)
    $('#rewind').insertAdjacentHTML(
      'beforebegin',
      '<button class="choice" data-action="extra">Extra scene · Player three ' +
        icon('audio') +
        '</button>'
    )
  $('#coda').onclick = () => openBook('14')
}
actions.reset = () => {
  panel(
    'Start again?',
    `<p>The case and notes will reset. You keep the endings you’ve seen and your reading position.</p><div class="line"><button class="soft" data-action="dismiss">Keep progress</button><button class="ink" id="yes">Start over</button></div>`
  )
  $('#yes').onclick = () => {
    state = { ...start(), records: state.records, traces: state.traces, keepsakes: state.keepsakes }
    show('game')
    draw()
    wakeMusic()
  }
}
actions.log = () => {
  panel(
    'Recent dialogue',
    state.log
      .filter(mark => scenes[mark.split('.')[0]]?.[mark.split('.')[1]])
      .map(mark => {
        const [s, i] = mark.split('.'),
          beat = scenes[s][i]
        return `<p>${beat.who === '-' ? '' : `<small class="small kicker">${actorName(beat)}</small><br>`}${esc(beatText(beat))}${listenTo(clipFor(beat, mark))}</p>`
      })
      .join('') || '<p>No lines yet.</p>',
    true
  )
  modal.scrollTop = modal.scrollHeight
}
actions.cast = () => {
  const ids = Object.keys(cast).filter(k => unlocked.has(k))
  panel(
    'The cast',
    ids.length
      ? `<div class="castGrid">${ids
          .map(k => {
            const [, name, , img] = entries.get(k)
            return `<button class="castBtn" data-cast="${k}"><img alt="" src="${art(img)}"><span>${name}</span></button>`
          })
          .join('')}</div>`
      : '<p>Portraits appear here when you meet someone by name. Start the story to meet the cast.</p>',
    true
  )
  $$('[data-cast]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.cast,
          [, name, , img, , copy] = entries.get(k)
        const suits = wardrobe[k]
        // Each wardrobe is a separate set of cels. The gallery carries no story labels.
        panel(
          name,
          `<img id="face" alt="${name}" class="itemArt" src="${art(img)}"><p>${copy}</p>
      ${fieldCards[k]?.html || ''}
      <div class="line costumes"><button class="soft" data-action="cast">Cast</button>${suits ? '<button id="outfit" class="soft">Outfit</button><button id="expression" class="ink">Change expression</button>' : ''}</div>`
        )
        if (suits) {
          let slot = 0,
            mood = 0
          function update() {
            $('#face').src = art(suits[slot] + mood)
          }
          $('#expression').onclick = () => {
            mood = (mood + 1) % 3
            update()
          }
          $('#outfit').onclick = () => {
            slot = (slot + 1) % suits.length
            update()
          }
        }
      })
  )
}

actions.menu = () => {
  const pastFields = ['field2', 'field3', 'field4', 'field0', 'field1'].filter(k =>
    state.unlocked.includes(k)
  )
  panel(
    'Pause',
    `<p class="muted">${opening[state.id]} · ${state.records.length} of 3 endings</p>
  <button class="row" data-action="dismiss">${icon('play')}Resume</button>
  <button class="row" data-action="chapters">${icon('list')}Jump to a chapter</button>
  <button class="row" data-action="notes">${icon('book')}Field notes</button>
  <button class="row" data-action="log">${icon('list')}Dialogue log</button>
  <button class="row" data-action="guide">${icon('book')}Encyclopedia</button>
  <button class="row" data-action="cast">${icon('people')}The cast</button>
  ${(off || window.LIMINAL_PERSONAL) && scenes[state.id]?.[state.step]?.who && scenes[state.id][state.step].who !== '-' ? '<button class="row" data-action="takes">' + icon('audio') + 'Rehearse this line</button>' : ''}
  <button class="row" data-action="music">${icon('music')}Score &amp; volume</button>
  ${pastFields.map(id => `<button data-revisit="${id}" class="row">${icon('history')}Revisit · ${opening[id]}</button>`).join('')}
  <button class="row" data-action="reset">${icon('history')}Start over</button>
  <p class="muted">Space advances. Left goes back. T crosses time. Stop halfway on the slider to follow a sound. Escape opens this menu. Progress saves on this device.</p>`
  )
  $$('[data-revisit]').forEach(
    b =>
      (b.onclick = () => {
        state.round = 0
        enter(b.dataset.revisit)
      })
  )
}
document.addEventListener('keydown', e => {
  if (
    view !== 'game' ||
    modal.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches('input,textarea,select')
  )
    return
  if (e.key === 'Escape') {
    if (game.classList.contains('clean')) actions.hide()
    else actions.menu()
    return
  }
  if (e.key.toLowerCase() === 'g') {
    actions.guide()
    return
  }
  if (!field.hidden && e.key.toLowerCase() === 't') shift(state.then > 0.5 ? 0 : 1)
  if (talk.hidden) return
  if (e.key === 'ArrowRight' || (e.key === ' ' && !e.target.matches('button'))) {
    e.preventDefault()
    advance()
  }
  if (e.key === 'ArrowLeft') $('#prev').click()
})

function expose(t) {
  const found = state.traces.includes(state.loc),
    mid = t >= 0.4 && t <= 0.6
  const overlay = $('#exposure')
  if (mid && overlay.hidden) knock([0, 0.31])
  overlay.hidden = !mid
  $('#exposure span').textContent = found ? scraps[state.loc][0] : 'Follow the sound'
  $('#detail').textContent = mid ? 'Two rooms. One sound.' : scraps[state.loc][t < 0.5 ? 1 : 2]
  $('#time').setAttribute(
    'aria-valuetext',
    mid ? 'Between years. Follow the sound.' : Math.round(t * 100) + ' percent towards the past'
  )
}
function traceNotes() {
  const n = state.traces.length
  return (
    (n === Object.keys(scraps).length
      ? `<button class="row chosen" data-action="extra">${icon('audio')} Player three · Extra scene</button>`
      : '') +
    (n
      ? `<h3 class="sectionLabel">Between years · ${n} / ${Object.keys(scraps).length}</h3>` +
        Object.keys(scraps)
          .filter(k => state.traces.includes(k))
          .map(
            k =>
              `<button class="row" data-action="trace" data-room="${k}">${icon('audio')}<span>${scraps[k][0]}<small>${places[k][0]}</small></span></button>`
          )
          .join('')
      : '<p class="muted">Stop the slider halfway across to listen between years.</p>') +
    (state.seen.length ? '<h3 class="sectionLabel">Objects</h3>' : '')
  )
}
actions.trace = b => {
  clearInterval(glimpse)
  const k = b.dataset.room || state.loc
  if (!state.traces.includes(k)) {
    state.traces.push(k)
    saveGame()
    expose(state.then)
  }
  const [name, , , a, c] = scraps[k]
  discover([name, a, c].join(' · '), '')
  panel(
    name,
    `<div class="small kicker">Between years　${state.traces.length} / ${Object.keys(scraps).length}</div><p>${a}</p><p>${c}${listenTo('trace-' + k)}</p>
   <div class="line"><button class="soft" data-action="dismiss">Return</button>${state.traces.length === Object.keys(scraps).length ? '<button class="ink" data-action="extra">Player three</button>' : '<button class="ink" data-action="notes">Field notes</button>'}</div>`
  )
  if (!b.dataset.room) {
    hearDiscovery()
    playDetail(
      {
        beach: 'water',
        kitchen: 'clink',
        wall: 'motor',
        lane: 'tick',
        basement: 'knock',
        shop: 'signal',
        room: 'paper',
        park: 'wrapper',
        road: 'bus',
      }[k]
    )
  }
}
actions.extra = () => {
  discover(thirdPlayer.join(' · '), '')
  panel(
    'Player three',
    `<img class="fullArt" src="${art('park-then')}" alt=""><p class="small kicker">An extra scene　/　Sunday</p>${thirdPlayer.map((p, i) => '<p>' + esc(p) + listenTo('extra-' + i) + '</p>').join('')}<button class="ink" data-action="dismiss">Return</button>`,
    true
  )
  const lines = $$('#inside [data-jp]')
  if (lines.length) {
    const all = document.createElement('button')
    all.className = 'soft'
    all.textContent = 'Play scene'
    all.dataset.jp = lines.map(b => b.dataset.jp).join(',')
    inside.querySelector('header').after(all)
    if (enabled && get('japaneseDub', true)) playNote(all.dataset.jp, all)
  }
}

function drawCanvas() {
  stage('cafe', 0)
  eventBox.innerHTML = `<section class="eventCard"><span class="small kicker">Fourteen minutes left</span><h2>Inside the cloud</h2><p>She turns the laptop towards you. Who goes into the rabbit’s thoughts?</p>
 <button class="choice" data-sketch="girl">The girl across the table.</button>
 <button class="choice" data-sketch="driver">The man who drives the school bus.</button>
 <button class="choice" data-sketch="empty">Leave it for her.</button></section>`
  $$('[data-sketch]').forEach(
    b =>
      (b.onclick = () => {
        state.sketch = b.dataset.sketch
        enter(nextScene.canvas)
      })
  )
}
actions.chapters = () => {
  panel(
    'Chapters',
    `<p class="muted">Jump to a chapter in the visual novel. Your notes stay with you. The next scene becomes your new save.</p>` +
      chapters
        .map(
          ch =>
            `<button class="row" data-scene="${ch.id}"><small>${ch.n}</small><span>${esc(ch.title)}</span>${icon('right')}</button>`
        )
        .join('')
  )
  $$('[data-scene]').forEach(
    b =>
      (b.onclick = () => {
        enter(b.dataset.scene)
        wakeMusic()
      })
  )
}

function interlude() {
  const story = interludes[state.id]
  stage(story.place, 0, state.id === 'ferry' ? 'hush' : undefined)
  eventBox.innerHTML = `<section class="eventCard"><span class="small kicker">${esc(story.label)}</span><h2>${esc(story.title)}</h2><p>${esc(story.intro)}</p>
   ${story.records.map(([label], i) => `<button class="choice" data-paper="${i}">${esc(label)}${state.keepsakes.includes(state.id + '.' + i) ? icon('check') : icon('right')}</button>`).join('')}
   <button class="ink leaveTable" id="moveOn">${esc(story.exit)} ${icon('right')}</button></section>`
  eventBox.scrollTop = 0
  $$('[data-paper]').forEach(
    btn =>
      (btn.onclick = () => {
        const id = state.id + '.' + btn.dataset.paper
        if (!state.keepsakes.includes(id)) {
          state.keepsakes.push(id)
          saveGame()
        }
        interlude()
        openRecord(id, true)
      })
  )
  $('#moveOn').onclick = () => enter(nextScene[state.id])
}
function openRecord(id, playing = false) {
  const [scene, n] = id.split('.'),
    source = interludes[scene]
  const [title, ...lines] = source.records[n]
  discover(title + ' ' + lines.join(' '), sectionOf[scene]?.n || '')
  panel(
    title,
    `<div class="small kicker">${esc(source.label)}</div>${lines.map(t => '<p>' + esc(t) + '</p>').join('')}<button class="ink" id="backToTable">${playing ? 'Put it back' : 'Field notes'}</button>`
  )
  if (playing)
    playDetail(
      {
        shelf: ['click', 'paper', 'click'],
        forecast: ['zip', 'sweep', 'signal'],
        ferry: ['paper', 'pour', 'leaf'],
      }[scene][n]
    )
  $('#backToTable').onclick = playing ? dismiss : actions.notes
}
function keptRecords() {
  if (!state.keepsakes.length) return ''
  return (
    `<h3 class="sectionLabel">Loose pages · ${state.keepsakes.length} of 9</h3>` +
    state.keepsakes
      .map(id => {
        const [scene, n] = id.split('.'),
          source = interludes[scene]
        return `<button class="row" data-kept="${esc(id)}" data-action="readKept">${icon('book')}<span>${esc(source.records[n][0])}<small>${esc(source.label)}</small></span></button>`
      })
      .join('')
  )
}
actions.readKept = btn => openRecord(btn.dataset.kept)

const palette = {
  r: '#9cdbff',
  y: '#ffb49b',
  s: '#d5c6ff',
  h: '#ffc384',
  f: '#93efc5',
  k: '#f7dd8d',
  w: '#b2d5fa',
  a: '#97e7ed',
  b: '#ffdda9',
  e: '#fda3b2',
}
const wardrobe = {
  r: ['r', 'rs'],
  h: ['h', 'hs'],
  w: ['w', 'ws'],
  s: ['s', 'ss'],
  k: ['k', 'ks'],
  f: ['f', 'fs'],
  y: ['t', 'u', 'y', 'o'],
}
function look(beat, n) {
  const { who, place, past } = beat,
    role = who[0]
  if (!cast[role]) return ''
  if (cast[role][3]) return cast[role][3]
  let suit = role
  if (role === 'y') {
    if (place === 'wall' && past) suit = 'o'
    else if (n === 8 || n === 9 || place === 'cafe' || (n === 10 && place === 'beach' && beat.real))
      suit = 'u'
    else if (!['end', 'beach'].includes(place)) suit = 't'
  } else if (role === 'w' && beat.relaxed) suit = 'ws'
  else if (
    (n === 9 &&
      ['room', 'basement', 'flat'].includes(place) &&
      (past || place === 'flat') &&
      !beat.live) ||
    (role === 'r' && n === 8 && past) ||
    (role === 'f' && place === 'shop' && past) ||
    (role === 's' && n === 14) ||
    (role === 'r' && place === 'studio')
  )
    suit += 's'
  return suit + who[1]
}
function closeUp(line) {
  for (const [pattern, id] of [
    [/dark red purse|cat was asleep|acrylic astronaut hung/, 2],
    [/phone with a cracked corner|a small yellow star|star went out/, 12],
    [/hair tie to fasten|red handlebar grip/, 3],
    [/a single wheel|peach-shaped patch/, 23],
    [/long flat tag|missing letter was on the key/i, 28],
    [/red torch/, 29],
    [/little purple laptop|a laptop with a crack/, 8],
    [/little red button|red switch with a chip/, 1],
    [/yellowing tape held the two/, 3],
    [/onion in the margin|under First movement/i, 6],
    [/aerials|television set/, -1],
  ])
    if (pattern.test(line)) return id >= 0 ? 'obj' + id : ''
  return ''
}
function perform(beat, n) {
  const host = $('#sprites'),
    text = beatText(beat),
    actor = beat.who[0]
  let key = look(beat, n),
    role = actor
  const prop = !beat.insert && !key && (beat.propKey || closeUp(text))
  // Let the other person's reaction last for a short line of stage direction.
  const prior = scenes[state.id]?.[state.step - 1]
  if (
    !key &&
    !prop &&
    !beat.insert &&
    prior?.place === beat.place &&
    prior.past === beat.past &&
    text.length < 95 &&
    !beat.heading &&
    !beat.italic &&
    /^(She|He|I |They|For a |The girl|Yumi|Ryohashi|Hiroto|Fuka|Suzumi|Kakkeda|William)/.test(text)
  ) {
    key = look(prior, n)
    role = prior.who[0]
  }
  const name = key || prop
  const kind = prop ? 'prop' : cast[role]?.[3] ? 'machine' : 'actor'
  drawCast(host, name, kind, role, beat, n, prop)
  const who = $('#who'),
    words = $('#words')
  who.style.setProperty('--voice', palette[actor] || '#ffe5ba')
  words.replaceChildren()
  const parts = text.split(
    /(\b(?:[A-Z][A-Z0-9]+(?: +[A-Z0-9]+)+|\d\d:\d\d:\d\d|0000\d|[SE]0[126])\b|[“”])/g
  )
  for (const p of parts) {
    if (!p) continue
    if (/^([A-Z0-9]{2}|\d\d:)/.test(p)) {
      const b = document.createElement('strong')
      b.textContent = p
      words.append(b)
    } else words.append(p)
  }
  words.classList.toggle('document', !!beat.italic)
  words.classList.toggle('sign', !!beat.italic && text === text.toUpperCase() && /[A-Z]/.test(text))
  words.classList.toggle('short', text.length < 17 && !cast[actor] && !beat.heading)
  discover(text + ' ' + actorName(beat), sectionOf[state.id]?.n || '')
}
function transfer() {
  stage('hotel', 0, 'orders')
  eventBox.innerHTML = `<section class="eventCard transfer"><span class="small kicker">Day Hotel　/　Guest copy</span><h2>Two guests, one gate</h2>
    <p>The red dot is still under the patch. The other hole goes right through both copies.</p>
    <div class="ticket"><b>Room D　 ·　 2 guests</b><div>${[...'ABCDE'].map(x => `<span>${x}<i class="punch p${x}"></i></span>`).join('')}</div></div>
    <p id="question">Which stop had Yumi booked for both beds?</p>
    <div class="destinations">${['River steps', 'Barber row', 'Courts', 'Day Hotel', 'Eastbound'].map((x, i) => `<button data-stop="${i}"><b>${'ABCDE'[i]}</b> ${x}</button>`).join('')}</div>
    <p id="result" role="status"></p><button class="quietTransfer" id="explain">Compare the two slips</button></section>`
  discover(eventBox.textContent, sectionOf[state.id]?.n || '')
  let second = false
  $('#explain').onclick = () => {
    $('#result').textContent = second
      ? 'The holes in the two tickets Ryo held up both let light through the E.'
      : 'The clerk patched over the booking Yumi made with the red pen. She had asked to go down to the water.'
  }
  $$('[data-stop]').forEach(
    b =>
      (b.onclick = () => {
        const k = +b.dataset.stop
        if (k !== (second ? 4 : 0)) {
          $('#result').textContent = second
            ? 'Hold the yellow ticket up to the light. Which hole goes all the way through?'
            : 'That’s a different stop. Look for the spot of red ink from her pen.'
          return
        }
        knock()
        if (!second) {
          second = true
          $('#question').textContent = 'And where was the first bed checked out?'
          $('#result').textContent = 'A for the river. The machine left one other mark.'
          $('.ticket').classList.add('lift')
        } else {
          $('.destinations').hidden = true
          $('#explain').hidden = true
          $('#question').textContent = 'A → E　·　Both beds'
          $('#result').textContent =
            'She asked for the river. By the time he held the door open, both tickets were punched for the platform.'
          const go = document.createElement('button')
          go.className = 'ink'
          go.id = 'keepSlip'
          go.textContent = 'Fold the yellow copy'
          go.onclick = () => {
            state.slip = true
            enter(nextScene.transfer)
          }
          $('.transfer').append(go)
        }
      })
  )
  eventBox.scrollTop = 0
}

// Keep the other speaker on stage for face-to-face exchanges. Never materialise a
// telephone caller or a memory while the listener is telling the story.
function partner(beat, n, role) {
  const pair =
    (['school', 'road', 'cafe', 'park', 'end', 'hotel', 'porch'].includes(beat.place) &&
      [2, 3, 4, 8, 10, 13].includes(n)) ||
    (beat.place === 'beach' && [3, 10].includes(n))
      ? 'ry'
      : n === 5 && ['lane', 'shop'].includes(beat.place)
        ? 'hs'
        : n === 11 && beat.place === 'suite'
          ? 'kw'
          : n === 6 && beat.place === 'basement'
            ? 'hf'
            : n === 9 && beat.place === 'flat'
              ? 'hk'
              : ''
  if (
    !pair.includes(role) ||
    beat.place === 'hotel' ||
    (n === 10 && beat.place === 'beach' && !beat.real)
  )
    return ''
  const other = pair.replace(role, '')
  const nearby = scenes[state.id].slice(Math.max(0, state.step - 6), state.step).reverse()
  const last = nearby.find(
    b => b.place === beat.place && b.past === beat.past && b.who[0] === other
  )
  if (!last) return ''
  return look({ ...last, who: other + '0' }, n)
}
function drawCast(host, name, kind, role, beat, n, prop) {
  const second = kind === 'actor' && name && !prop ? partner(beat, n, role) : ''
  const key = name + '|' + second
  if (key === lastScene) return
  const prev = host.querySelector('[data-active]')
  const nodes = []
  // A fixed side for each member of a pair avoids eyeline reversals.
  const left =
    beat.place === 'suite' ? role === 'k' : 'rh'.includes(role) || (role === 'f' && !second)
  function portrait(id, side, live) {
    const img = new Image()
    img.alt = ''
    img.src = art(id)
    img.className =
      kind +
      (side ? ' left' : '') +
      (!live ? ' listening' : '') +
      (live && prev?.dataset.who === role ? ' same' : '')
    if (live) {
      img.dataset.who = role
      img.dataset.active = 'yes'
    }
    nodes.push(img)
  }
  if (second) portrait(second, !left, false)
  if (name) portrait(name, left, true)
  host.classList.toggle('duet', !!second)
  host.replaceChildren(...nodes)
  lastScene = key
}

// Optional local actor takes. No microphone session starts from gameplay.
let noteBtn
const localJapan = Object.fromEntries(
  [...volumeLines.flatMap(row => [...(row[4] || []), row[7]]), ...gameExtras]
    .filter(Boolean)
    .map(id => [id, true])
)
function clipFor(beat, id) {
  if (beat?.memory === 0 && state.sketch === 'empty') return 'canvas-empty'
  return beat?.ref ? beat.localVoice : id
}
function clearNote() {
  noteBtn?.classList.remove('playing')
  noteBtn = null
}
function stopNote() {
  if (noteBtn) sceneAudio.silence()
  clearNote()
}
function listenTo(key) {
  return localJapan[key]
    ? '<button type="button" class="notePlay" data-jp="' +
        key +
        '" aria-label="Listen in Japanese">' +
        icon('audio') +
        '</button>'
    : ''
}
function playDetail(key) {
  if (enabled && key && get('foleyOn', true)) {
    sceneAudio.stopEffects()
    sceneAudio.effect(key, 0, sceneAudio.speaking)
  }
}
function hearDiscovery() {
  const b = inside.querySelector('[data-jp]')
  if (b && enabled && get('japaneseDub', true)) playNote(b.dataset.jp, b)
}
function playNote(ids, btn) {
  const same = noteBtn === btn && sceneAudio.speaking
  stopNote()
  if (same) return
  if (!enabled || !get('japaneseDub', true)) {
    toast('Enable sound and Japanese voices in the music room.')
    return
  }
  takes.stop()
  wakeMusic()
  if (!sceneAudio.ctx) return
  noteBtn = btn
  btn.classList.add('playing')
  sceneAudio.say(ids.split(','))
}
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-jp]')
  if (btn) playNote(btn.dataset.jp, btn)
  const p = e.target.closest('#prose [data-say]')
  if (p && !e.target.closest('[data-term]') && !getSelection().toString()) {
    if (pageListening) seekPage(p)
    else playNote(p.dataset.say, p)
  }
})
const oneShots = {
  'keep.1': 'stairs',
  'keep.6': 'wrapper',
  'keep.8': 'click',
  'keep.11': 'paper',
  'keep.15': 'sand',
  'keep.18': 'signal',
  'keep.19': 'water',
  'keep.21': 'paper',
  'send.3': 'whirr',
  'send.6': 'receipt',
  'send.9': 'paper',
  'send.11': 'latch',
  'send.12': 'cart',
  'send.14': 'click',
  'send.17': 'foot',
  'send.19': 'click',
  'send.20': 'keys',
  'send.24': 'paper',
  'send.25': 'phone',
}
$('#replayLine').onclick = () => {
  if (!enabled) {
    actions.sound()
    return
  }
  if (!get('japaneseDub', true) && !get('foleyOn', true)) {
    toast('Enable Japanese voices or effects in Score.')
    return
  }
  takes.tap()
  runAuto()
}
actions.samples = () => {
  dismiss()
  takes.stop()
  const win = document.createElement('dialog'),
    f = document.createElement('iframe'),
    back = document.createElement('button')
  win.style.cssText =
    'max-width:100%;width:100%;height:100%;max-height:100%;padding:0;border:0;background:#f8f6ef;border-radius:0;overflow:hidden;inset:0;margin:0'
  back.textContent = '‹　Return to Limbinal'
  back.style.cssText =
    'display:block;width:100%;height:calc(44px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 16px 0;background:#162944;text-align:left;color:white;border:0;border-radius:0;font:500 14px system-ui'
  back.onclick = () => win.close()
  f.title = 'Limbinal · Compare voices and effects'
  f.style.cssText =
    'width:100%;height:calc(100% - 44px - env(safe-area-inset-top));display:block;border:0;background:#f8f6ef'
  win.append(back, f)
  document.body.appendChild(win)
  const wasPlaying = ctx?.state === 'running'
  if (wasPlaying) ctx.suspend()
  win.onclose = () => {
    win.remove()
    if (wasPlaying && enabled) ctx?.resume()
    document
      .querySelector(view === 'game' ? '#game [data-action=menu]' : '#title [data-action=music]')
      ?.focus({ preventScroll: true })
  }
  win.showModal()
  if (off) f.srcdoc = off.samples
  else f.src = './samples/'
}
const takes = (() => {
  let db,
    pending = false,
    epoch = 0,
    refs = new Set(off || window.LIMINAL_PERSONAL ? get('takeKeys', []) : [])
  const key = () => state.id + '.' + originalBeat(state.id, state.step)
  function open() {
    if (!db)
      db = new Promise((resolve, reject) => {
        const r = indexedDB.open('limbinal-sound-01', 1)
        r.onupgradeneeded = () => r.result.createObjectStore('lines')
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
    return db
  }
  async function withLine(id, change) {
    const conn = await open()
    return new Promise((resolve, reject) => {
      const txn = conn.transaction('lines', change === undefined ? 'readonly' : 'readwrite')
      const store = txn.objectStore('lines')
      const r =
        change === undefined
          ? store.get(id)
          : change === null
            ? store.delete(id)
            : store.put(change, id)
      txn.oncomplete = () => resolve(r.result)
      txn.onabort = () => reject(txn.error)
    })
  }
  function stop(keepEffects = false) {
    epoch++
    pending = false
    sceneAudio.silence()
    if (keepEffects !== true) sceneAudio.stopEffects()
  }
  async function tap(continuous = false) {
    const here = scenes[state.id]?.[state.step]
    if (!here || !enabled || view !== 'game' || modal.open || talk.hidden || document.hidden) return
    if (!ctx || ctx.state !== 'running') wakeMusic()
    if (!sceneAudio.ctx) return
    const id = key(),
      dub = clipFor(here, state.id + '.' + state.step)
    const custom = refs.has(id) && get('voicesOn', true)
    const voiced = custom || (get('japaneseDub', true) && localJapan[dub])
    // One ordinary forward tap can reveal narration while the actor finishes.
    // Back, replay, a jump and a new voice replace the old performance.
    const carry =
      continuous &&
      !voiced &&
      get('japaneseDub', true) &&
      !pending &&
      !(sceneAudio.voice?.clip instanceof Blob) &&
      scenes[state.id][state.step - 1]?.localVoice
    if (!carry) stop(continuous)
    if (get('foleyOn', true))
      sceneAudio.effect(here.fxKey || oneShots[id], here.delay || 0, voiced || sceneAudio.speaking, here.echo)
    const ticket = epoch
    if (voiced) {
      pending = true
      try {
        const clip = custom ? await withLine(id) : dub
        if (ticket !== epoch) return
        if (clip) sceneAudio.say(clip, { level: custom ? get('takeVolume', 0.91) : 1 })
        else if (get('japaneseDub', true) && localJapan[dub]) sceneAudio.say(dub)
      } catch {
        if (ticket === epoch) toast('Could not read the rehearsal take.')
      } finally {
        if (ticket === epoch) pending = false
      }
    }
    if (get('japaneseDub', true)) {
      const next = scenes[state.id].slice(state.step + 1, state.step + 4).find(b => b.localVoice)
      if (next) sceneAudio.warm(next.localVoice)
    }
  }
  const active = () => pending || sceneAudio.busy
  const directions = {
    r: 'Start the thought before the breath. Leave the joke a fraction late.',
    y: 'One person beside you. Let the last syllable land without a smile if it hurts.',
    h: 'You’re already on your way somewhere. Save the stillness for bad news.',
    s: 'Quietly precise. Give a question time to become uncomfortable.',
    k: 'Talk to somebody you want on your side. Don’t play the outcome.',
    w: 'Keep it conversational, especially when it starts to cost you.',
    f: 'There’s a small job in your hands. Half your attention stays with it.',
    a: 'A curious child with a good ear, always listening for the next thing.',
    b: 'A tired professional at the end of a good shift.',
    e: 'Speak as if the instructions are entirely reasonable.',
  }
  actions.takes = async () => {
    const id = key(),
      beat = scenes[state.id]?.[state.step]
    if (!beat || beat.who === '-' || !(off || window.LIMINAL_PERSONAL)) return
    stop()
    const resume = ctx?.state === 'running'
    if (resume) ctx.suspend()
    let previewURL,
      blob,
      rec,
      stream,
      abandoned = false,
      limit
    function closeInput() {
      clearTimeout(limit)
      stream?.getTracks().forEach(t => t.stop())
      stream = null
    }
    function end() {
      if (rec?.state === 'recording') rec.stop()
      closeInput()
    }
    function cleanup() {
      abandoned = true
      end()
      if (resume && enabled) ctx.resume().catch(() => {})
      if (previewURL) URL.revokeObjectURL(previewURL)
    }
    panel(
      'Rehearsal room',
      `<div class="small kicker">${esc(actorName(beat))}　·　${esc(id)}</div>
    <p class="readingLine">${esc(beatText(beat))}</p>
    <p class="muted">${esc(directions[beat.who[0]] || 'Leave some space at the end.')}</p>
    <div class="line"><button class="ink" id="recordLine">Record</button><button class="soft" id="takeFile">Import audio</button><input id="takeUpload" type="file" accept="audio/*" hidden></div>
    <p class="muted" id="takeStatus">For this line only. Takes stay in this browser.</p>
    <audio controls id="audition" hidden></audio><div class="line" id="reviewTake" hidden><button class="ink" id="useTake">Keep take</button><a id="downloadTake" download>Export</a><button class="soft" id="removeTake">Remove</button></div>
    <div class="line"><label><input type="checkbox" id="voicesOn" ${get('voicesOn', true) ? 'checked' : ''}> Play takes</label><input aria-label="Voice level" id="voiceLevel" type="range" value="${get('takeVolume', 0.91) * 100}"></div>`,
      false,
      cleanup
    )
    const status = $('#takeStatus'),
      audio = $('#audition'),
      record = $('#recordLine')
    function review(item) {
      if (abandoned || !item) return
      if (item.size > 12 * 1024 * 1024 || !item.size || !item.type.startsWith('audio/')) {
        status.textContent = 'Choose an audio clip under 12 MB.'
        return
      }
      blob = item
      if (previewURL) URL.revokeObjectURL(previewURL)
      audio.src = previewURL = URL.createObjectURL(item)
      audio.hidden = $('#reviewTake').hidden = false
      $('#downloadTake').href = previewURL
      const ext =
        { mpeg: 'mp3', mp4: 'm4a', 'x-wav': 'wav' }[item.type.split('/')[1].split(';')[0]] ||
        item.type.split('/')[1].split(';')[0].replace(/\W/g, '')
      $('#downloadTake').download = 'Limbinal-' + id + '.' + ext
      $('#useTake').disabled = true
      audio.onloadedmetadata = () => {
        if (!abandoned) $('#useTake').disabled = false
      }
      audio.onerror = () => {
        status.textContent = 'This browser could not play this file.'
      }
    }
    $('#voicesOn').onchange = e => put('voicesOn', e.target.checked)
    $('#voiceLevel').oninput = e => {
      audio.volume = e.target.value / 100
      put('takeVolume', audio.volume)
    }
    $('#takeFile').onclick = () => $('#takeUpload').click()
    $('#takeUpload').onchange = e => {
      review(e.target.files[0])
      status.textContent = 'Listen before keeping. This replaces only the current line.'
    }
    $('#useTake').onclick = async () => {
      try {
        await withLine(id, blob)
        refs.add(id)
        if (!put('takeKeys', [...refs])) throw Error()
        dismiss()
        tap()
      } catch {
        status.textContent = 'Local storage unavailable. Export your recording to keep a copy.'
      }
    }
    $('#removeTake').onclick = async () => {
      try {
        await withLine(id, null)
        refs.delete(id)
        put('takeKeys', [...refs])
        dismiss()
      } catch {
        status.textContent = 'Could not remove the saved recording.'
      }
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) record.hidden = true
    record.onclick = async () => {
      if (rec?.state === 'recording') {
        end()
        return
      }
      audio.pause()
      record.disabled = true
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (abandoned) {
          closeInput()
          return
        }
        const chunks = []
        rec = new MediaRecorder(stream)
        rec.ondataavailable = e => {
          if (e.data.size) chunks.push(e.data)
        }
        rec.onstop = () => {
          closeInput()
          if (abandoned) return
          record.textContent = 'Record again'
          status.textContent = 'Listen before keeping. This replaces only the current line.'
          review(new Blob(chunks, { type: rec.mimeType }))
        }
        rec.start()
        record.textContent = 'Stop'
        limit = setTimeout(end, 45000)
        status.textContent = 'Recording this line. Stops automatically after 45 seconds.'
      } catch {
        closeInput()
        status.textContent = 'Microphone unavailable. You can import a recording.'
      }
      record.disabled = false
    }
    if (refs.has(id))
      try {
        const take = await withLine(id)
        if (!blob) review(take)
      } catch {
        status.textContent = 'Could not retrieve the saved take.'
      }
  }
  return { tap, stop, active }
})()
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    takes.stop()
    stopNote()
  }
})
