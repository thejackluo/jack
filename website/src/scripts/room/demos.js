// Self-contained, fictional examples. No keys, requests or real contacts.
export function demo(el, id) {
  const $ = selector => el.querySelector(selector)
  const all = selector => [...el.querySelectorAll(selector)]
  function mount(label, body) {
    el.innerHTML = '<h3>' + label + '</h3>' + body + '<output aria-live="polite"></output>'
  }
  function result(text) {
    const out = $('output')
    out.textContent = text
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      out.animate(
        [
          { opacity: 0.65, translate: '0 3px' },
          { opacity: 1, translate: '0' },
        ],
        { duration: 220 }
      )
  }
  function buttons(labels, fn, selected = 0) {
    const row = document.createElement('div')
    row.className = 'demoOptions'
    $('output').before(row)
    for (const [i, text] of labels.entries()) {
      const btn = document.createElement('button')
      btn.textContent = text
      row.append(btn)
      btn.onclick = () => {
        for (const sibling of row.children)
          sibling.setAttribute('aria-pressed', String(sibling === btn))
        fn(i)
      }
    }
    if (selected !== null) row.children[selected].click()
  }
  switch (id) {
    case 'senate-throne': {
      mount('Who can move?', '<p>A rival sits on the throne beside an empty square. Whose pawn can you slide into the gap?</p><p><a href="/senate-throne/">Play Senate Throne</a> · <a href="/senate-throne/Senate-Throne-Offline.html" download="Senate-Throne-Offline.html">Download offline</a></p>')
      buttons(['Only mine', 'Any unprotected neighbor'], i => {
        result(i ? 'Exactly. Slide the rival off the throne to deny their house two points at the vote.' : 'Look again. You can move a rival too. Choose an unprotected pawn directly beside the gap.')
      }, null)
      break
    }
    case 'tandem': {
      mount('Pair your phone', '<p>Open Tandem on a computer and scan its QR code with your iPhone. What would you like to do?</p>')
      buttons(['Use my keyboard', 'See my screen', 'Share a link'], i => {
        result([
          'Type in the computer tab. Your draft appears on your iPhone as you type. Tap Copy or Share to use it in another app.',
          'In Safari, choose Connect & share screen if available. The computer can view the feed. You can also send a screenshot.',
          'Paste an HTTPS address in either tab. The other device gets an Open link button. You choose when to open it.',
        ][i])
      })
      break
    }
    case 'into-space-4': {
      // Cape Sol free-flight checkpoints, in km. Keep this preview independent of game saves.
      const gates = [5, 15, 32, 51, 72, 95, 121, 152, 192, 244, 312, 400]
      mount(
        'Trace the climb',
        `<label>Peak altitude <strong aria-hidden="true"></strong>
          <input type="range" min="0" max="${gates.at(-1)}" value="10">
        </label>`
      )
      const slider = $('input')
      const trace = () => {
        const km = slider.valueAsNumber
        const next = gates.findIndex(gate => gate > km)
        $('strong').textContent = km + ' km'
        slider.setAttribute('aria-valuetext', km + ' km')
        result(
          next === -1
            ? `All ${gates.length} checkpoints cleared. You’re in free space. Set a course for the Moon.`
            : `${next} of ${gates.length} checkpoints cleared. Another ${gates[next] - km} km to the yellow line at ${gates[next]} km.`
        )
      }
      slider.oninput = trace
      trace()
      break
    }
    case 'agent-school': {
      mount(
        'Approve a sample order',
        `
       <div class="baton"><span>You</span><i></i><span>Agent</span><i></i><span>Reviewer</span></div>
       <label>Notebooks for Friday <strong>9</strong><input type="range" min="6" max="12" value="9"></label>
       <div class="quotes"><div>Harbor Press <span>$28 · Monday</span></div><div>Orchard Paper <span>$35 · Thursday</span></div></div>
       <div class="demoOptions"><button>Compare offers</button><button hidden>Reduce quantity</button></div>`
      )
      const [next, alternative] = all('button')
      function show(stage) {
        const count = +$('input').value,
          total = 35 * count
        const over = total > 300
        $('strong').textContent = count
        all('.baton span').forEach((b, i) =>
          b.classList.toggle('active', i === [0, 1, 2, 0][stage])
        )
        all('.baton i').forEach((b, i) => b.classList.toggle('passed', stage > i))
        $('.quotes').classList.toggle('compared', stage > 0)
        next.textContent = [
          'Compare offers',
          'Review order',
          over ? 'Allow $' + total : 'Approve draft',
          'Start again',
        ][stage]
        alternative.hidden = stage !== 2 || !over
        alternative.onclick = () => {
          $('input').value = 8
          show(2)
        }
        next.onclick = () => show((stage + 1) % 4)
        result(
          [
            'You have $300. The notebooks need to arrive by Friday.',
            'Harbor Press misses the deadline. Orchard can deliver ' +
              count +
              ' for $' +
              total +
              '.',
            over
              ? 'This is $' +
                (total - 300) +
                ' over budget. Approve the exception or order eight instead.'
              : 'The draft leaves $' + (300 - total) + ' in the budget. Ready to approve?',
            'Draft approved for ' + count + ' notebooks at $' + total + '. No order was sent.',
          ][stage]
        )
      }
      $('input').oninput = () => show(0)
      show(0)
      break
    }
    case 'rolo': {
      const people = [
        [
          'Mina',
          'Robotics dinner',
          'I promised to introduce her to a hardware founder.',
          'Make an introduction',
        ],
        ['Rae', 'Boston coffee', 'Asked for a pianist for a short film.', 'Share a recording'],
        [
          'Leo',
          'Atlanta hackathon',
          'Looking for a designer for a transit app.',
          'Recommend a designer',
        ],
        ['Noor', 'Design meetup', 'Working on a camera for film students.', 'Send a sample reel'],
      ]
      const saved = new Set()
      mount(
        'Find someone from a conversation',
        `<input type="search" maxlength="64" aria-label="Search fictional contacts" placeholder="Try dinner, pianist or designer" value="dinner">
       <div class="demoOptions queryHints"></div><div class="contacts"></div>`
      )
      const search = () => {
        const query = $('input').value.trim().toLowerCase()
        const words = query
          .split(/\s+/)
          .filter(w => !['a', 'at', 'the', 'in', 'for', 'was', 'i', 'who'].includes(w))
        const hits = people.filter(p => words.every(w => p.join(' ').toLowerCase().includes(w)))
        $('.contacts').replaceChildren(
          ...hits.map(([name, where, note, task]) => {
            const line = document.createElement('div'),
              action = document.createElement('button')
            line.innerHTML = '<b>' + name + '</b> · ' + where + '<p>' + note + '</p>'
            const render = () => {
              action.textContent = saved.has(name) ? 'Remove reminder' : task
              action.setAttribute('aria-pressed', String(saved.has(name)))
            }
            render()
            action.onclick = () => {
              if (saved.has(name)) saved.delete(name)
              else saved.add(name)
              render()
              result(
                saved.size
                  ? 'Follow up with ' + [...saved].join(', ') + '. Saved only in this example.'
                  : 'No reminders left.'
              )
            }
            line.append(action)
            return line
          })
        )
        all('.queryHints button').forEach(b =>
          b.setAttribute('aria-pressed', String(b.textContent === query))
        )
        result(
          hits.length
            ? hits.map(p => p[0]).join(', ') + ' · Fictional contacts.'
            : 'No matches. Try robotics, Boston or hackathon.'
        )
      }
      for (const q of ['dinner', 'pianist', 'film', 'designer']) {
        const b = document.createElement('button')
        b.textContent = q
        b.onclick = () => {
          $('input').value = q
          search()
        }
        $('.queryHints').append(b)
      }
      $('input').oninput = search
      search()
      break
    }
    case 'weave': {
      mount(
        'A week of Japanese practice',
        '<div class="week"></div><div class="habitThread"><i></i></div><label>Weekly goal <strong></strong><input type="range" min="1" max="7" value="5"></label>'
      )
      for (const [i, day] of ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].entries()) {
        const b = document.createElement('button')
        b.textContent = day
        b.setAttribute('aria-pressed', String([0, 1, 4].includes(i)))
        $('.week').append(b)
        b.onclick = () => {
          b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))
          update()
        }
      }
      function update() {
        const goal = +$('input').value
        let run = 0,
          best = 0,
          count = 0
        for (const b of all('button')) {
          if (b.getAttribute('aria-pressed') === 'true') {
            count++
            best = Math.max(best, ++run)
          } else run = 0
        }
        $('strong').textContent = goal + (goal === 1 ? ' day' : ' days')
        $('.habitThread i').style.width = Math.min(100, (100 * count) / goal) + '%'
        result(
          count +
            ' of 7 days practiced. Longest streak is ' +
            best +
            (best === 1 ? ' day. ' : ' days. ') +
            (count >= goal ? 'Weekly goal reached.' : goal - count + ' to go.')
        )
      }
      $('input').oninput = update
      update()
      break
    }
    case 'magk-excel': {
      mount(
        'Edit a quarterly report',
        `
       <div class="cells"><label>Revenue ($k)<input type="number" min="1" max="9999" value="100"></label>
       <label>Costs ($k)<input type="number" min="0" max="9999" value="80"></label>
       <span>Margin<b></b></span></div>
       <div class="ledgerPlot" aria-hidden="true"></div>`
      )
      const table = [
        [100, 80],
        [125, 90],
        [150, 108],
        [180, 117],
      ]
      const [rev, cost] = all('input')
      buttons(['Q1', 'Q2', 'Q3', 'Q4'], i => {
        ;[rev.value, cost.value] = table[i]
        const compute = () => {
          const r = rev.valueAsNumber,
            c = cost.valueAsNumber
          if (!rev.value || !cost.value || !rev.checkValidity() || !cost.checkValidity()) {
            $('b').textContent = '…'
            result('Use positive revenue and nonnegative costs, up to 9,999.')
            return
          }
          table[i] = [r, c]
          const max = Math.max(...table.flat())
          $('.ledgerPlot').innerHTML = table
            .map(
              ([v, u], j) =>
                '<div class="' +
                (i === j ? 'active' : '') +
                '"><i style="height:' +
                (100 * v) / max +
                '%"></i><i style="height:' +
                (100 * u) / max +
                '%"></i></div>'
            )
            .join('')
          $('b').textContent = Math.round(((r - c) / r) * 100) + '%'
          result(
            'Q' +
              (i + 1) +
              ' gross ' +
              (r >= c ? 'profit' : 'loss') +
              ' is $' +
              Math.abs(r - c) +
              'k. Margin = (revenue − costs) ÷ revenue.'
          )
        }
        rev.oninput = cost.oninput = compute
        compute()
      })
      break
    }
    case 'efficore': {
      mount(
        'Power the evening peak',
        `
       <div class="powerRoute"><span>Battery</span><i></i><span>Home</span><i></i><span>Grid</span></div>
       <div class="charge"><i></i></div>
       <label>Stored energy to use <strong></strong><input type="range" min="0" max="10" value="4"></label>
       <label>Peak rate <strong></strong><input type="range" min="10" max="65" step="5" value="30"></label>`
      )
      const update = () => {
        const [n, price] = all('input').map(b => +b.value)
        const [kwh, cents] = all('strong')
        kwh.textContent = n + ' kWh'
        cents.textContent = price + '¢ per kWh'
        $('.charge i').style.width = (10 - n) * 10 + '%'
        all('.powerRoute i').forEach((a, i) => {
          const amount = i ? 10 - n : n
          a.style.setProperty('--rate', 2 - 0.14 * amount + 's')
          a.classList.toggle('off', amount === 0)
        })
        result(
          'For 10 kWh of demand, buy ' +
            (10 - n) +
            ' kWh from the grid for $' +
            (((10 - n) * price) / 100).toFixed(2) +
            '. Stored solar saves $' +
            ((n * price) / 100).toFixed(2) +
            ' tonight.'
        )
      }
      all('input').forEach(input => (input.oninput = update))
      update()
      break
    }
    case 'arkos': {
      mount(
        'Take a preference between models',
        `
        <p>Remember that I prefer a window seat.</p><div class="seatMap"></div>
        <label><input type="checkbox" checked> Share memory between models</label>`
      )
      const positions = ['window', 'middle', 'aisle']
      let seat = 0,
        model = 0
      function update() {
        const shared = $('input').checked,
          remembered = model === 0 || shared
        all('.seatMap button').forEach((b, j) => {
          b.setAttribute('aria-pressed', String(remembered && seat === j))
          b.disabled = !remembered
        })
        $('p').textContent =
          'Remember that I prefer ' + (seat === 2 ? 'an ' : 'a ') + positions[seat] + ' seat.'
        result(
          model === 0
            ? 'Model A saved your ' + positions[seat] + ' preference. Try Model B.'
            : shared
              ? 'Model B remembers. Seat 14' + 'ABC'[seat] + ' selected.'
              : 'Model B has a blank history. Switch sharing back on to recall your seat.'
        )
      }
      for (const [i, pos] of positions.entries()) {
        const b = document.createElement('button')
        b.textContent = '14' + 'ABC'[i] + ' · ' + pos
        b.onclick = () => {
          seat = i
          update()
        }
        $('.seatMap').append(b)
      }
      $('input').onchange = update
      buttons(['Model A', 'Model B'], i => {
        model = i
        update()
      })
      break
    }
    case 't-run': {
      mount(
        'Race the train',
        `
      <svg class="transfer" viewBox="0 0 360 126" role="img" aria-label="Two routes between the same stops">
        <path stroke="#743559" d="M21 57L67 20H270L339 57"/>
        <path stroke="#425f80" stroke-dasharray="6 5" d="M21 57L86 100H169L188 81H314L339 57"/>
        <circle cx="21" cy="57" r="7"/><circle cx="339" cy="57" r="7"/>
        <text x="135" y="44">Train</text><text x="119" y="122">Run</text>
        <g fill="#772340" transform="translate(21 57)"><rect x="-14" y="-10" width="28" height="20" rx="5"/><path fill="#ffefd6" stroke="none" d="M-10-6h20v6h-20zM-9 4h5v2h-5zM4 4h5v2H4z"/></g>
        <g transform="translate(21 57)"><circle r="10" style="fill:#425f80;stroke:#fff7e4"/><path d="M-5 0h9m-3 -4l4 4-4 4" stroke="#fff" style="stroke-width:2"/></g>
      </svg>
      <label>Wait for the train <strong></strong><input type="range" min="0" max="12" value="7"></label>
      <label>Running time <strong></strong><input type="range" min="4" max="14" value="8"></label>
      <button>Race both routes</button>`
      )
      const inputs = all('input'),
        paths = all('.transfer > path'),
        icons = all('.transfer g')
      let frame = 0
      const draw = t => {
        const [wait, run] = inputs.map(b => +b.value)
        icons.forEach((g, i) => {
          const path = paths[i]
          const frac = i ? t / run : (t - wait) / 3
          const point = path.getPointAtLength(
            Math.max(0, Math.min(1, frac)) * path.getTotalLength()
          )
          g.setAttribute('transform', 'translate(' + point.x + ' ' + (point.y + (i ? 7 : -7)) + ')')
        })
      }
      const update = () => {
        cancelAnimationFrame(frame)
        const [wait, run] = inputs.map(b => +b.value)
        all('strong').forEach((b, i) => (b.textContent = inputs[i].value + ' min'))
        const delta = wait + 3 - run
        result(
          (delta === 0
            ? 'A tie.'
            : (delta > 0 ? 'Run' : 'Ride') + ' to save ' + Math.abs(delta) + ' min.') +
            ' The train takes ' +
            (wait + 3) +
            ' minutes including the wait. Running takes ' +
            run +
            '.'
        )
        draw(0)
      }
      inputs.forEach(b => (b.oninput = update))
      $('button').onclick = () => {
        update()
        const start = performance.now(),
          end = Math.max(+inputs[0].value + 3, +inputs[1].value)
        const tick = now => {
          if (!el.isConnected) return
          const t = (now - start) / 295
          draw(t)
          if (t < end) frame = requestAnimationFrame(tick)
        }
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) draw(end)
        else frame = requestAnimationFrame(tick)
      }
      update()
      break
    }
    case 'jackputer': {
      mount(
        'Build a gate from two bits',
        `
       <div class="circuit"><div><button></button><button></button></div>
       <svg viewBox="0 0 240 100" aria-label="NAND gate">
        <path d="M0 18H42V34H72"/><path d="M0 82H42V66H72"/>
        <path d="M72 13h54a37 37 0 0 1 0 74H72Z"/><circle cx="172" cy="50" r="9"/>
        <path d="M181 50H240"/><text x="115" y="56" text-anchor="middle">AND</text>
       </svg><b></b></div><div class="truth" aria-label="Try an input pair"></div>`
      )
      const bits = [1, 0]
      const gates = [
        ['NAND', (a, b) => 1 - (a & b), 'Both inputs must be on for the output to turn off.'],
        ['AND', (a, b) => a & b, 'Both inputs must be on.'],
        ['OR', (a, b) => a | b, 'Either input can turn on the output.'],
        ['XOR', (a, b) => a ^ b, 'Exactly one input must be on.'],
      ]
      let mode = 0
      for (let k = 0; k < 4; k++) {
        const btn = document.createElement('button')
        btn.onclick = () => {
          bits[0] = k >> 1
          bits[1] = k % 2
          gate()
        }
        $('.truth').append(btn)
      }
      function gate() {
        const [title, fn, why] = gates[mode]
        const out = fn(...bits)
        const wires = all('.circuit path')
        all('.circuit button').forEach((b, i) => {
          b.textContent = 'AB'[i] + ' · ' + bits[i]
          b.setAttribute('aria-pressed', String(!!bits[i]))
          wires[i].classList.toggle('high', !!bits[i])
          b.onclick = () => {
            bits[i] ^= 1
            gate()
          }
        })
        $('.circuit svg').setAttribute('aria-label', title + ' gate')
        $('.circuit text').textContent = mode === 0 ? 'AND' : title
        $('.circuit circle').style.display = mode === 0 ? '' : 'none'
        wires[2].setAttribute(
          'd',
          mode < 2
            ? 'M72 13h54a37 37 0 0 1 0 74H72Z'
            : (mode === 3 ? 'M54 13Q78 50 54 87 ' : '') +
                'M66 13Q88 50 66 87Q141 90 170 50Q141 10 66 13Z'
        )
        wires[3].setAttribute('d', 'M' + [181, 163, 170, 170][mode] + ' 50H240')
        wires[3].classList.toggle('high', !!out)
        $('.circuit b').textContent = out
        all('.truth button').forEach((b, k) => {
          b.textContent = '' + (k >> 1) + (k % 2) + ' → ' + fn(k >> 1, k % 2)
          b.setAttribute('aria-pressed', String(k === bits[0] * 2 + bits[1]))
        })
        result(title + ' returns ' + out + '. ' + why)
      }
      buttons(
        gates.map(g => g[0]),
        n => {
          mode = n
          gate()
        }
      )
      break
    }

    case 'asymmetry':
      mount(
        'Find a match for an empty classroom',
        '<p>Rae has space for 24 people on Thursday evening. Who could use it?</p>'
      )
      buttons(
        ['Film club', 'Chess team', 'Book club'],
        i =>
          result(
            [
              'Friday screening. The room fits but the day doesn’t.',
              'A Thursday tournament with 32 players. Eight seats short.',
              'Matched. Eighteen readers meet on Thursday night.',
            ][i]
          ),
        null
      )
      result('Choose a group to check the day and capacity.')
      break
    case 'jackipedia': {
      const links = {
        Boston: ['Piano', 'Trains'],
        Piano: ['Flow', 'Boston'],
        Trains: ['T Run', 'Boston'],
        Flow: ['Piano', 'Trains'],
        'T Run': ['Boston', 'Flow'],
      }
      mount('Follow a trail through my notes', '<p></p><div class="demoOptions"></div>')
      const history = []
      function follow(label) {
        history.push(label)
        $('p').textContent = history.slice(-4).join(' → ')
        $('.demoOptions').replaceChildren(
          ...links[label].map(next => {
            const b = document.createElement('button')
            b.textContent = next
            b.onclick = () => follow(next)
            return b
          })
        )
        result(
          {
            Boston: 'A sold-out recital and a very long subway ride.',
            Piano: 'I got the last standby seat at the recital.',
            Flow: 'The piano piece I wrote afterwards.',
            Trains: 'What would it take to visit every station?',
            'T Run': 'For some transfers, running beats the train.',
          }[label]
        )
      }
      follow('Boston')
      break
    }
    case 'vify-ai':
      mount(
        'Inspect a sample message',
        '<p>“Your package is on hold. <button>Act in 10 minutes</button> and <button>confirm your PIN</button> for a <button>second delivery</button>.”</p>'
      )
      result('Pick a phrase to inspect.')
      all('button').forEach(
        (b, i) =>
          (b.onclick = () =>
            result(
              [
                'A short deadline puts pressure on you to skip verification.',
                'A request for a bank PIN is the clearest warning sign here.',
                'Delivery is plausible. This phrase alone tells us little.',
              ][i]
            ))
      )
      break
    case 'calendai': {
      mount(
        'Edit this sample appointment',
        '<input type="text" maxlength="80" aria-label="Sample event, day and time" value="Piano on Friday at 3 pm">'
      )
      const parse = () => {
        const m = $('input')
          .value.trim()
          .match(
            /^(.+?)\s+on\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s+at\s+(1[0-2]|[1-9])(?::([0-5]\d))?\s*(am|pm)$/i
          )
        result(
          m
            ? [m[1], m[2], m[3] + ':' + (m[4] || '00') + ' ' + m[5].toUpperCase()].join(' · ')
            : 'Try “Lunch on Tuesday at 12 pm”. This example uses a simple pattern.'
        )
      }
      $('input').oninput = parse
      parse()
      break
    }
    default:
      el.hidden = true
  }
}
