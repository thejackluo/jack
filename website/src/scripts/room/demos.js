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
  function slider(title, body, label, max, start, render) {
    mount(
      title,
      body +
        '<label>' +
        label +
        ' <strong></strong><input type="range" min="0" max="' +
        max +
        '" value="' +
        start +
        '"></label>'
    )
    const update = () => render(+$('input').value, $('strong'))
    $('input').oninput = update
    update()
  }
  switch (id) {
    case 'agent-school': {
      mount(
        'Try a handoff',
        '<div class="baton"><span>You</span><i></i><span>Agent</span><i></i><span>Reviewer</span></div><p></p><button></button>'
      )
      const steps = [
        [
          'Compare two suppliers and prepare an order.',
          'Assign to agent',
          'You set a budget of $300.',
        ],
        [
          'The cheaper supplier can’t deliver in time.',
          'Ask for a decision',
          'The remaining option costs $315.',
        ],
        ['The order is over budget.', 'Reduce quantity', 'The agent pauses here for your call.'],
        [
          'The revised order fits the budget.',
          'Start again',
          'You have a draft for $280. Nothing was sent.',
        ],
      ]
      function go(n) {
        all('.baton span').forEach((step, i) =>
          step.classList.toggle('active', i === [0, 1, 2, 0][n])
        )
        const [task, action, status] = steps[n]
        $('p').textContent = task
        $('button').textContent = action
        $('button').onclick = () => go((n + 1) % steps.length)
        result(status)
      }
      go(0)
      break
    }
    case 't-run':
      slider(
        'Try a transfer',
        '<div class="race"><div>Ride <i></i></div><div>Run <i></i></div></div>',
        'Wait for the train',
        12,
        7,
        (n, tag) => {
          tag.textContent = n + ' min'
          const delta = n - 5
          all('.race i').forEach((bar, i) => {
            bar.style.width = ((i ? 8 : n + 3) / 15) * 100 + '%'
            bar.textContent = (i ? 8 : n + 3) + 'm'
          })
          result(
            delta === 0
              ? 'A tie. Eight minutes either way.'
              : (delta > 0 ? 'Run' : 'Ride') +
                  ' to save ' +
                  Math.abs(delta) +
                  ' min. Assume a 3 min ride and an 8 min run.'
          )
        }
      )
      break
    case 'jackputer': {
      mount(
        'Flip either input',
        '<div class="circuit"><div><button></button><button></button></div><svg viewBox="0 0 240 100" aria-label="NAND gate"><path d="M0 18H42V34H72"/><path d="M0 82H42V66H72"/><path d="M72 13h54a37 37 0 0 1 0 74H72Z"/><circle cx="172" cy="50" r="9"/><path d="M181 50H240"/><text x="88" y="56">AND</text></svg><b></b></div>'
      )
      const bits = [1, 0]
      function gate() {
        const out = Number(!(bits[0] && bits[1]))
        all('button').forEach((b, i) => {
          b.textContent = 'AB'[i] + ' · ' + bits[i]
          b.setAttribute('aria-pressed', String(Boolean(bits[i])))
          all('path')[i].classList.toggle('high', Boolean(bits[i]))
          b.onclick = () => {
            bits[i] ^= 1
            gate()
          }
        })
        $('path:last-of-type').classList.toggle('high', Boolean(out))
        $('b').textContent = out
        result('NAND returns ' + out + '. It only returns zero when both inputs are one.')
      }
      gate()
      break
    }
    case 'rolo': {
      const people = [
        ['Mina', 'Robotics dinner. I promised to introduce her to a hardware founder.'],
        ['Rae', 'Boston coffee. Asked for a pianist for a short film.'],
        ['Leo', 'Met at a hackathon. Looking for a designer.'],
      ]
      mount(
        'Search a fictional address book',
        '<input type="search" maxlength="64" aria-label="Search these fictional notes" placeholder="Try dinner, pianist or designer" value="dinner">'
      )
      const search = () => {
        const words = $('input').value.trim().toLowerCase().split(/\s+/)
        const hits = people.filter(p => words.every(w => p.join(' ').toLowerCase().includes(w)))
        result(
          hits.map(p => p.join(' · ')).join('\n') ||
            'No matches. Try robotics, Boston or hackathon.'
        )
      }
      $('input').oninput = search
      search()
      break
    }
    case 'weave': {
      mount('Mark a week of Japanese practice', '<div class="week"></div>')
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
        let run = 0,
          best = 0,
          count = 0
        for (const b of all('button')) {
          if (b.getAttribute('aria-pressed') === 'true') {
            count++
            best = Math.max(best, ++run)
          } else run = 0
        }
        result(
          count +
            ' of 7 days practiced. Longest streak is ' +
            best +
            (best === 1 ? ' day.' : ' days.')
        )
      }
      update()
      break
    }
    case 'magk-excel':
      mount(
        'Update a sample spreadsheet',
        '<div class="cells"><span>Revenue<b></b></span><span>Costs<b></b></span><span>Margin<b></b></span></div>'
      )
      buttons(['Q1', 'Q2', 'Q3', 'Q4'], i => {
        const [r, c] = [
          [100, 80],
          [125, 90],
          [150, 108],
          [180, 117],
        ][i]
        all('b').forEach(
          (b, j) =>
            (b.textContent = ['$' + r + 'k', '$' + c + 'k', Math.round(((r - c) / r) * 100) + '%'][
              j
            ])
        )
        result(
          'Gross profit for Q' +
            (i + 1) +
            ' is $' +
            (r - c) +
            'k. The formula stays the same when the source changes.'
        )
      })
      break
    case 'efficore':
      slider(
        'Shift stored solar power to 6 pm',
        '<div class="charge"><i></i></div>',
        'Battery discharge',
        10,
        4,
        (n, tag) => {
          tag.textContent = n + ' kWh'
          $('i').style.width = (10 - n) * 10 + '%'
          result(
            'With 10 kWh of demand, buy ' +
              (10 - n) +
              ' kWh from the grid. At $0.30 per kWh, that costs $' +
              ((10 - n) * 0.3).toFixed(2) +
              '.'
          )
        }
      )
      break
    case 'arkos':
      mount(
        'Swap the model',
        '<p>Remember that I prefer a window seat.</p><label><input type="checkbox" checked> Share memory between models</label>'
      )
      buttons(['Model A', 'Model B'], i => {
        const answer = () =>
          result(
            i === 0
              ? 'Model A saved your preference.'
              : $('input').checked
                ? 'Model B can read the saved preference. Window seat selected.'
                : 'Model B has a blank history. Which seat do you prefer?'
          )
        $('input').onchange = answer
        answer()
      })
      break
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
