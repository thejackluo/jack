'use strict'
// A line is either @location [past] [music], or a speaker/expression and text.
// The adaptation is separate from the editable prose. Scene IDs also identify saves.
const cast = {
  r: [
    'Ryohashi',
    'The builder',
    'Co-founder of Limbo. He can remember how to put a motor together from a battery and a magnet. He cannot remember who taught him. At home he keeps a spreadsheet giving each day a score to three decimal places.',
  ],
  y: [
    'Yumi Sato',
    'The observer',
    'She charted the first trials by hand. She wants to know who gets the original record when the machine and its subject disagree. Used to keep a list of stars you could still see through the lights of the city.',
  ],
  h: [
    'Hiroto',
    'The visitor',
    'A former Limbo employee and an organiser in W9. Excellent at thinking on his feet, terrible at delivering bad news. He keeps a standing appointment every Sunday.',
  ],
  s: [
    'Suzumi',
    'The translator',
    'She once subtitled the film that sold Limbo to the public. Now she collects the parts that were cut. Likes tidy rooms and arguments that survive translation.',
  ],
  f: [
    'Fuka',
    'The repairer',
    'A hardware specialist who knows where to buy a single replacement screw at midnight. She used to wash glasses at Gyudon no Sato. The last human cook taught her to make stock.',
  ],
  k: [
    'Kakkeda',
    'The other founder',
    'Ryohashi’s partner at Waseda. A good judoka, a better salesman. When he talks about what Limbo can do for ordinary families he is thinking of one particular man.',
  ],
  a: [
    'S01',
    'The first companion',
    'A cassette-sized robot built out of Ryohashi’s more optimistic years. Has two working wheels, an eject button and some opinions about the uses of both.',
    'cassette',
  ],
  b: [
    'S02',
    'The night shift',
    'An old service unit at Gyudon no Sato. Knows everyone’s usual order and how much the till was short in September 2017. Has been considering a change of career.',
    'cook',
  ],
  e: [
    'E06',
    'Recovery unit',
    'Sent to collect a file from booth three. Bound by the rules governing a working kitchen.',
    'grip',
  ],
}
const places = {
  basement: ['Beneath the shop', 'Tokyo · 2030', 'The student lab · 2023', 'orders'],
  shop: ['Gyudon no Sato', 'After closing · 2030', 'The trial · 2023', 'orders'],
  room: ['The workbench', 'Limbo · Sixth circuit', 'Before Waseda · 2021', 'street'],
  park: ['Kare Park', 'Limbo · Seventh circuit', 'Last day of the internet · 2021', 'street'],
  beach: ['The Pacific', 'Edge of Limbo', 'Happy World · August 2021', 'street'],
  tide: ['Yumi’s room', 'Central · No clock', 'Central · No clock', 'table'],
  lamp: ['Heavy Weather', 'Two players', 'Two players', 'street'],
  end: ['A table by the door', 'Somewhere between', 'Somewhere between', 'table'],
  cover: ['The street', 'Limbo', 'Limbo', 'street'],
}
const clues = {
  switch: [
    'basement',
    0,
    33,
    58,
    1,
    'Red switch',
    'A crescent is missing from the rim. Underneath, two wires are labelled OBSERVER and SUBJECT. Both still lead upstairs.',
    'f0',
    'That second wire is getting a signal. I can feel the switch get warm.',
  ],
  form: [
    'basement',
    1,
    32,
    36,
    6,
    'Observer’s sheet',
    'Yumi’s handwritten times. First movement at 18:47:29. Finger makes contact at 18:48:19. She drew a little onion in the margin.',
    's0',
    'That’s his actual hand touching the switch. I know her handwriting. I used to copy her homework.',
  ],
  ticket: [
    'shop',
    0,
    39,
    69,
    0,
    'Kitchen duplicate',
    'Booth 3 · 18:47:32 · PLAIN RICE. Below it a red line says VOID. The replacement is a small beef bowl with extra onion.',
    'b',
    'Customer copies end at the total. The kitchen keeps the corrections.',
  ],
  film: [
    'shop',
    1,
    66,
    50,
    7,
    'Recruitment film',
    'A bowl of plain rice. The subtitles read “He got to order for himself for the first time in three years.” The film cuts to black before the customer moves.',
    's1',
    'Yes, I wrote that line. Yes, I knew. I thought if we got the grant we could fix it.',
  ],
  purse: [
    'room',
    0,
    85,
    66,
    2,
    'The sleeping cat',
    'In the lining, a speaker and a little brass key. Outside, the yellow cottage acquires another floor. The front door has a brass lock.',
    'a',
    'Listen. Two knocks together. A pause. One more.',
  ],
  desk: [
    'room',
    1,
    28,
    47,
    8,
    'Spanish homework',
    'A copy of Heavy Weather. In the fog you can’t see the other player. You answer the boat by reversing the two gaps between three knocks.',
    'r2',
    'I wrote a program to do it that afternoon. After that, neither of us wanted to play.',
  ],
  frame: [
    'park',
    0,
    38,
    53,
    9,
    'The missing swing',
    'One seat is gone. Someone has wound a black hair tie around a chain. The rubber snaps when you touch it.',
    'a',
    'You’ve got the little picture from the purse. Put your thumb on it.',
  ],
  photo: [
    'park',
    1,
    77,
    79,
    3,
    'A red bicycle',
    'The back says “Last day of the internet · August 2021.” Yumi is borrowing a hair tie to fasten the little bike’s brake. She leaves for Japan at the end of the summer.',
    'y1',
    'Genius? It’s my third trip. Have you considered helping me?',
  ],
  card: [
    'beach',
    0,
    55,
    83,
    4,
    'The August print',
    'A striped parasol lying sideways. Four sawn-off posts behind it. “In April we lost the tower. In August I lost the deposit.” Postmarked August 2021.',
    'r0',
    'We put it on its side to keep the wind off. I still owe her six dollars.',
  ],
  tower: [
    'beach',
    1,
    30,
    51,
    10,
    'The perfect tower',
    'A new ladder. Fresh paint. The same striped parasol, upright. The calendar in the hut says August 2021. A girl in a white dress waits up on the steps.',
    'y0',
    'I thought you said you’d always wanted to come up here.',
  ],
  soda: [
    'shop',
    0,
    55,
    74,
    5,
    'An inverted glass',
    'A wet ring on the counter. Turn a glass over and the staff will keep that seat for someone. In the cupboard is a case of peach soda labelled WHEN.',
    'f2',
    'He still orders it. Nobody else in this place drinks the stuff.',
  ],
  name: [
    'park',
    1,
    24,
    76,
    8,
    'A guest account',
    'One guest login survives on an old laptop. KEVINSBROTHER. The Wi-Fi from the yellow house reached exactly to the forward end of the swing.',
    'r2',
    'We let him play. He was eight. I never even asked what his name was.',
  ],
}
const cases = [
  {
    sites: ['basement', 'shop'],
    title: 'What did the film leave out?',
    pair: ['ticket', 'form'],
    items: ['ticket', 'film', 'form', 'switch'],
    goal: 'Find when the customer actually answered.',
    question: 'How many seconds did the first order precede his touch?',
    answer: 47,
    hints: [
      'Look at the restaurant in both years. The film cuts early.',
      'The kitchen kept its own copy. Yumi wrote down when the finger made contact.',
      'Compare the kitchen duplicate and the observer’s sheet. Subtract 18:47:32 from 18:48:19.',
    ],
  },
  {
    sites: ['room', 'park', 'beach'],
    title: 'Which part of August was added?',
    pair: ['card', 'tower'],
    items: ['photo', 'frame', 'card', 'tower', 'desk', 'purse'],
    goal: 'Find something the summer put back.',
    hints: [
      'Start at the workbench. A key opens the cottage beyond the slide.',
      'Use the brass key and the red bicycle photograph to reach the coast. Check the same shore in both years.',
      'Compare the August print and the perfect tower. How much of the tower was left after the storm?',
    ],
  },
]
const story = {
  keep: `@beach past
r0|Put me on the beach. Just long enough to tell her I’m sorry.
-|He makes the steps come back. She comes down them two at a time.
y1|It’s all right. It wasn’t you.
-|He hasn’t said anything yet.
r0|How much do I owe you?
y0|Nothing. Really.
-|He asks again. The umbrella is already paid for. His mother is on her way with a bag of fruit. He finished school with excellent marks.
@room now street
a|You can let go of my hand now.
-|In the cassette window he can see his own thumb holding the rewind button down.
r1|How long?
a|Here? A little under a minute.
-|On his desk lies a sheet of squared paper. Line after line, in the handwriting he used in school, he’s written out the same small debt.
-|Six dollars. Six dollars. Six dollars.
@beach past
-|The next time I go back I take a pen. I write the cost of the umbrella on my arm before I go through.
y1|You’ve got ink all over you.
-|She rubs at it with the corner of a beach towel. I have to tell her to stop three times before she does.
r0|What was I going to ask you?
y1|Whether I wanted to stay for the sunset.
-|There’s a place here where the tide leaves a pool at low water. I can see a light in it, moving, one long wait between the first two flashes.
-|I kneel down to give it an answer. The surface of the water is warm.
@room
a|Ryo?
-|He gets out the piece of cardboard we used to keep the pages apart. He pushes it under my thumb.
a|I’ve been practising with the book. Do you want to see?
-|It’s very quiet in the room while he waits.
-|He starts reading out loud anyway.`,
  send: `@basement
s0|We sent the film. Nobody can tell from it whether the chairs still work the same way. We can send them the timing of the last three calls.
r0|You’ll have to stay connected to get a fourth.
s0|I know.
-|For a second I can hear somebody breathing on the line.
r2|Take mine. Ask me something you know I’ll get wrong.
h0|Ryo. Where did you graduate from?
-|The printer answers before I can open my mouth.
-|WASEDA. FIRST CLASS. Underneath, in much fainter ink, it prints what I actually say.
r0|I didn’t.
-|Suzumi puts my hand on the envelope, so to speak. The last name to come off the sheet is mine.
s0|Sent.
-|The hand withdraws. Somewhere in the wall a relay opens. They can still hear the kitchen. The surf is gone.
@shop now table
-|By the morning, nine people have brought their own corrections to the shuttered shop. Fuka has borrowed a folding table.
f0|I thought they’d bring receipts. This man’s brought his whole bed.
-|The man shows her how his mother used to answer by touching her heel to the rail. He has a little film on his phone.
f0|Could you go back a bit? I want to see what happened after.
-|Behind them, the queue turns the corner.
@lane past
-|Fuka sits on the kerb. She asks the man to give her a hand tipping the bed up. A spring has worn through the paint in a neat little arc.
f0|How many times do you think she’s had to do that?
-|He goes to the foot of the bed and looks at the mark. He takes a picture of it. He has to go right down on his knees to get the light.
-|By sundown there are twenty-three cases on the desk. Suzumi types the number at the top of the page and sits back. She deletes it.
s0|Can you get me the file for the first one?
h0|The man with the bed?
s0|The woman in it.
-|She puts the name above the photograph. She starts again.
@tide
-|Somewhere behind a wall, a phone goes on ringing. The woman in the room sits with her fingers on the little red button, waiting for the pause in which she can ask a question.`,
}
const endings = {
  hand: ['A table by the door', 'She calls back. The next appointment is hers to make.', 'end'],
  keep: ['Paid in full', 'On this beach everything has been forgiven in advance.', 'beach-then'],
  send: [
    'The correction desk',
    'For the first time, the kitchen keeps regular hours.',
    'shop-then',
  ],
}
const scenes = {}
for (const [id, body] of Object.entries(story)) {
  let location
  scenes[id] = []
  for (const row of body.split('\n')) {
    if (row.startsWith('@')) {
      const [place, era, cue] = row.slice(1).split(' ')
      location = { place, past: era === 'past', cue }
    } else if (row.trim()) {
      const [who, line] = row.split('|')
      scenes[id].push({ ...location, who, line })
    }
  }
}

// The stories left between two exposures. These are optional and can be found
// in any order. The original owner of a memory isn't always the photographer.
const scraps = {
  basement: [
    'The spare key',
    'A faint tapping on the back of the monitor.',
    'The solder burns on the desk are fresh.',
    'On the back of the switch box, in a child’s idea of capital letters, are the words PLAYER TWO. There’s a space underneath where somebody has rubbed out a much longer name.',
    'Fuka scrapes a little of the paint away with a thumbnail. “Hey. We used to make these in school. You could get the buttons out of a broken mouse.”',
  ],
  shop: [
    'A sound check',
    'Somebody has washed one glass and left it to dry.',
    'A man is laughing just outside the picture.',
    'Before the first take, a student props up his phone against the vinegar bottle. He plays a recording of a foghorn. Two short blasts. A longer wait.',
    'The man in the chair taps on the armrest. The student takes the phone away. “Hold it,” says the man’s son. “He’s playing.”',
  ],
  room: [
    'Spanish homework',
    'A fan spins down in the next room.',
    'The little boats have names written on their hulls.',
    'There’s an envelope inside the game folder. A child has drawn a map in which the Pacific comes all the way up to the slide. There’s a house for the keeper of the lighthouse and a house for the captain of the boat.',
    'A third, much smaller house has been drawn on a rock. Underneath, in Yumi’s writing, it says, “He says somebody has to be the weather.”',
  ],
  park: [
    'The fare',
    'The chain is still warm from somebody’s hand.',
    'A truck is backing up outside the yellow house.',
    'There’s another picture from the day of the move. A boy in khaki shorts is taking fruit snacks out of his pockets, one packet at a time, and handing them back to everybody who paid him for the internet.',
    '“I’m keeping the open ones,” he says. Nobody has asked him to do this.',
  ],
  beach: [
    'November',
    'The tide comes in from both directions.',
    'A lifeguard whistles with two fingers.',
    'The server that ran Heavy Weather went down on the ninth of November. Last month it was up again for eleven minutes. One player signed in from Arizona.',
    'He spent the eleven minutes making it snow.',
  ],
}
const thirdPlayer = [
  'On Sunday, S01 finds a message in an account Ryohashi thought he’d closed.',
  '“Hi. You don’t know me. Were you the guy who made the thing that answered the boat?”',
  'The date is nine years ago. There’s a little paper clip beside it.',
  '“I fixed it.”',
  'They open the game. The computer returns every signal perfectly. They watch it go on doing this for the better part of a morning before Ryohashi works it out.',
  'He gets up and goes downstairs to make tea.',
  'The instant the chair is empty the lamp goes out.',
  'He sits down. The lamp comes on.',
  '“How the hell did he do that?”',
  'In the corner of the screen a tiny green light comes on beside a picture of a microphone. S01 goes round behind the chair. He gives the loose floorboard a poke with the point of his antenna.',
  'Out in the fog, somebody answers.',
  '“Send him a message,” S01 says.',
  '“He’ll be seventeen.”',
  '“Right.”',
  '“He might have forgotten the whole thing.”',
  '“Right.”',
  'He types, “It’s a very good fix. Does it still work if you change houses?”',
  'They move the chair across the room to wait.',
]

Object.assign(places, {
  hand: ['After rain', 'A drop of ink', 'Before the first knock', 'table'],
  threshold: ['The door', 'Light behind the glass', 'Before the first knock', 'table'],
  double: ['The double house', 'On the step', 'Two addresses', 'street'],
  white: ['After rain', 'A door in the distance', 'Before the first knock', 'table'],
  kitchen: ['The kitchen', 'Limbo · 08:55', 'Before school · California', 'street'],
  wall: ['The double house', 'The photograph room', 'The last print · August', 'street'],
  road: ['The school road', 'Under the wires', 'Minutes earlier · The fracture', 'street'],
  lane: ['West Nine', 'Tokyo · Friday night', 'The morning shift · Tuesday', 'orders'],
  cafe: ['The window table', 'After school', 'Over the station · Tokyo', 'salt'],
})
places.room[1] = 'Limbo · Upstairs'
places.park[1] = 'Limbo · At the swings'
places.basement[1] = 'Tokyo · August 2030'
places.shop[1] = 'Tokyo · 2030'
const early = {
  clasp: [
    'kitchen',
    0,
    34,
    70,
    'kitchen',
    'Sleeping cat',
    'The right ear was darned with burgundy thread. There is a tiny astronaut on the zip. The tip of her thumb is missing.',
    'r0',
    'Whatever else I own, I am almost certain I have never learnt to sew.',
  ],
  latch: [
    'kitchen',
    0,
    65,
    37,
    'kitchen',
    'Fridge notice',
    'Milk. Batteries. Pick up an envelope of prints on Friday. The last line looks like my own writing.',
    'r0',
    'Friday was ticked off twice.',
  ],
  doodle: [
    'kitchen',
    1,
    43,
    80,
    'kitchen-then',
    'Drawing lesson',
    'A cat in the margin with a crooked ear. Hanging from it, a little astronaut giving an incomplete thumbs-up. Two hands have drawn on this page.',
    'r1',
    'I know the square handwriting. I want to know who drew the face on the moon.',
  ],
  straw: [
    'kitchen',
    1,
    63,
    55,
    'kitchen-then',
    'Two glasses',
    'The lip of one glass is pink with strawberry. The stripe on that straw is wound the opposite way to the other one.',
    'r0',
    'I remember trying to unwind it.',
  ],
  seam: [
    'road',
    0,
    40,
    82,
    'road',
    'Puddle',
    'Left foot on the kerb. Right foot in the gutter. The tracks stop under a telephone wire.',
    'r0',
    'There’s more of the sky in the puddle than there is overhead.',
  ],
  ball: [
    'road',
    1,
    37,
    37,
    'road-then',
    'Green tennis ball',
    'High up in the gutter of a house. Somebody has drawn a stick figure of a girl on it, upside down.',
    'r0',
    'For a second I could have reached up and taken it.',
  ],
  wire: [
    'road',
    1,
    57,
    75,
    'road-then',
    'Fallen wire',
    'A single low wire has pulled the porcelain cap off the third pole. The cap is blue beneath the grey paint.',
    'r0',
    'I wonder how far I could get if I followed that wire.',
  ],
  glue: [
    'wall',
    0,
    50,
    35,
    'wall',
    'Packing list',
    'A note under the glass. Kitchen items in the small box, the blinds in the long one. Buy tape.',
    'r0',
    'A whole house divided into boxes according to length.',
  ],
  pole: [
    'wall',
    1,
    34,
    34,
    'wall-then',
    'Pole in a summer print',
    'Behind the girl, the third pole has a blue porcelain cap. A distinctive loop of cable hangs below it. The caption reads SCHOOL DRIVE.',
    'r0',
    'There’s no drive here on my map.',
  ],
  queue: [
    'lane',
    0,
    35,
    61,
    'lane',
    'Sign on the door',
    'Closed until six. Pickups in the morning. Six receipts have been taped inside, facing the street.',
    'h0',
    'The ink runs as soon as it gets wet.',
  ],
  axle: [
    'lane',
    0,
    71,
    54,
    'lane',
    'Recovery van',
    'The intake screen is still visible. TAG 057. East depot. One wheel with a hand-cut, peach-shaped patch. No rider logged.',
    's0',
    'They took it on its own. That still leaves us a person to look for.',
  ],
  repair: [
    'lane',
    1,
    52,
    76,
    'lane-then',
    'Wheel by the counter',
    'A repair photograph from Tuesday. A single tyre. Fuka has trimmed the patch to the shape of a peach, just for the hell of it.',
    'h0',
    'She made me hold the glue while she cut the little leaf.',
  ],
  flour: [
    'lane',
    1,
    32,
    46,
    'lane-then',
    'White handprint',
    'A five-fingered print on the glass in rice flour. Too big to be Fuka’s.',
    's0',
    'It’s on the inside. Somebody leaning out.',
  ],
}
for (const [k, d] of Object.entries(early)) clues[k] = d
cases.push(
  {
    sites: ['kitchen'],
    title: 'Has the cat been here before?',
    pair: ['clasp', 'doodle'],
    items: ['clasp', 'latch', 'doodle', 'straw'],
    goal: 'Find the same small defect in two years.',
    miss: 'Do both records show the same damaged figure?',
    hints: [
      'Inspect the glints. Move the slider from Now to Past to see other objects.',
      'Look at the zip. Someone drew its owner’s things in an exercise book.',
      'Connect Sleeping cat and Drawing lesson.',
    ],
  },
  {
    sites: ['road', 'wall'],
    title: 'Where does the missing road lead?',
    pair: ['wire', 'pole'],
    items: ['seam', 'wire', 'ball', 'glue', 'pole'],
    goal: 'Trace one utility line into a photograph.',
    miss: 'Look for a matching colour on the third pole.',
    hints: [
      'Look at the road before it closed. The thing you’re tracing once ran overhead.',
      'Travel to the double house and step inside the summer print.',
      'Connect Fallen wire to Pole in a summer print.',
    ],
  },
  {
    sites: ['lane'],
    title: 'What did the depot actually collect?',
    pair: ['axle', 'repair'],
    items: ['queue', 'axle', 'repair', 'flour'],
    goal: 'Identify something made by Fuka.',
    miss: 'The receipt for the cakes doesn’t prove that she got in the car.',
    hints: [
      'Inspect the recovery van outside the shop.',
      'Go back to Tuesday. Look for a repair in a very particular shape.',
      'Connect Recovery van to Wheel by the counter.',
    ],
  }
)
const newScraps = {
  kitchen: [
    'Loose change',
    'The clasp opens a fraction.',
    'A pencil rolls towards an empty seat.',
    'A woman counts six dollars out on the table. A boy slips two back without her seeing. He spends the rest of recess standing outside the pool.',
    'The next morning she gives him the money in coins, exactly the number the gate takes. She stands at the window until she hears the turnstile.',
  ],
  road: [
    'After the bell',
    'A tyre hisses through the rain.',
    'The wire is humming.',
    'At the bottom of the hill a school bus waits outside a house with the porch light on. Its driver gets out, looks up at a window and puts his hands to his mouth.',
    '“He’ll be down in a minute,” a girl calls. She’s halfway up the hill, still in her socks. “He doesn’t know it’s Wednesday.”',
  ],
  wall: [
    'The negative',
    'Paper lifting in the damp.',
    'A motor winds a strip of film.',
    'One frame earlier, there is a hand in front of the lens. A long white scar crosses the base of the thumb.',
    'A man in the garden of the orange house is wearing the same watch as the boy. His other hand rests on the neck of a guitar.',
  ],
  lane: [
    'Eight yen',
    'A coil in a machine cools down.',
    'The front grille ticks in the sun.',
    'On Tuesday a floor cleaner earns eight yen for advertising winter tyres to its owner. It buys the same ad again.',
    'Six times in a week its owner has laughed. Each time he’s looked down and said the thing’s name.',
  ],
}
// A tilde places one still on the following paragraph, across all of its lines.
const paragraphArt = new Map()
const chapters = [],
  nextScene = {},
  sectionOf = {},
  canvasNotes = {
    girl: [
      'I draw the girl sitting across from me. I get the little tooth right. She says it makes her look like a criminal.',
      'On the back of the diagram somebody has drawn a very unflattering picture of me. There’s a little tooth showing under my top lip.',
    ],
    driver: [
      'I draw the man who drives the bus. He waits by our garden on Wednesdays. I always forget how early it comes.',
      'The drawing is still here. I recognise his face immediately. I have no idea who the driver was.',
    ],
    empty: [
      'I leave the inside of the cloud blank and turn the laptop round. “Your turn.” She puts a hand over the screen while she draws.',
      'I turn the paper over. There’s half a rabbit. The rest of it must have been on the other side of the screen.',
    ],
  }
function cuts(line) {
  const out = []
  while (line.length > 162) {
    const head = line.slice(0, 162)
    let at = 0
    for (const re of [/[.!?…][”’]?\s/g, /[,]\s/g, /\s/g]) {
      const matches = [...head.matchAll(re)]
      at = matches.length ? matches.at(-1).index + matches.at(-1)[0].length : 0
      if (at >= 65) break
    }
    if (!at) at = 160
    out.push(line.slice(0, at).trim())
    line = line.slice(at).trim()
  }
  if (line) out.push(line)
  return out
}
{
  let ch,
    id,
    part,
    loc,
    last,
    insert = '',
    relaxed = false,
    real = false,
    live = false
  function begin() {
    if (last) nextScene[last] = id
    last = id
    sectionOf[id] = ch
    scenes[id] = []
  }
  for (const [row, ref, ambience, fxKey, spoken, layer, delay, , still, echo] of volumeLines) {
    if (row.startsWith('# ')) {
      const [n, title, artKey] = row.slice(2).split(' | ')
      id = n === '00' ? 'open' : 'c' + n
      ch = { id, n, title, artKey }
      chapters.push(ch)
      part = 0
      begin()
      loc = { place: artKey.replace('-then', ''), past: artKey.endsWith('-then') }
      if (n === '00') loc = { place: 'white', past: false }
      scenes[id].push({
        ...loc,
        who: '-',
        heading: n === '00' ? 'Prologue' : 'Chapter ' + n,
        line: title,
      })
    } else if (row.startsWith('@')) {
      const [place, era, cue] = row.slice(1).split(' ')
      loc = { place, past: era === 'past', cue }
    } else if (row.startsWith('~')) {
      insert = 'detail-' + row.slice(1)
    } else if (row.startsWith('^')) {
      const tag = row.slice(1)
      if (tag === 'reply') {
        scenes[id].push({ ...loc, who: '-', memory: 1, line: 'An old sketch in the margin.' })
        continue
      }
      nextScene[id] = tag
      sectionOf[tag] = ch
      last = tag
      id = ch.id + '_' + ++part
      begin()
      if (tag === 'canvas')
        scenes[id].push({ ...loc, who: '-', memory: 0, line: 'An empty cloud.' })
    } else if (row !== '* * *') {
      let [who, copy] = row.includes('|') ? row.split('|') : ['-', row]
      if (insert) paragraphArt.set(copy, insert)
      if ('abe'.includes(who[0])) who = who[0]
      if (copy.startsWith('She’d been on one beach')) real = true
      if (copy.startsWith('The other girl') || copy.startsWith('There had been no steps'))
        real = false
      if (copy.includes('William had taken off')) relaxed = true
      if (ch.n === '09' && loc.place === 'basement' && !loc.past) live = true
      if (
        ref==='09.111' ||
        (ch.n === '09' && ['room', 'flat'].includes(loc.place))
      )
        live = false
      const hidden = who[0] === 'y' && Number(ch.n) < 5
      const clothes =
        who[0] === 'y' &&
        !['beach', 'end'].includes(loc.place) &&
        (Number(ch.n) < 10 || loc.place === 'tide')
      // Standalone dialogue has its own nameplate. Keep action and subtext.
      let prose = copy.replaceAll('*', '')
      if (who !== '-' && /^“/.test(prose)) {
        prose = prose.replace(
          /([,?!…])” (?:he|she|S01|S02|Yumi|Fuka|Suzumi|Ryohashi|Hiroto|Kakkeda|William) (?:said|asked|whispered|called)\.(?= “|$)/g,
          (_, end) => (end === ',' ? '.' : end) + '”'
        )
        prose = prose.replace(
          /([,?!…])” (?:said|asked) (?:S01|S02|Yumi|Fuka|Suzumi|Ryohashi|Hiroto|Kakkeda|William)\.(?= “|$)/g,
          (_, end) => (end === ',' ? '.' : end) + '”'
        )
        if (!prose.slice(1, -1).includes('”') && prose.endsWith('”')) prose = prose.slice(1, -1)
      }
      const fragments = cuts(prose)
      let sayAt=fragments.findIndex(part=>part.includes('“'))
      if (sayAt<0) sayAt=0
      if (spoken.length > 1) sayAt = Math.max(0,fragments.length - spoken.length)
      for (const [fragment,line] of fragments.entries())
        scenes[id].push({
          ref, ambience, layer, delay, still, echo,
          propKey:fragment===fragments.length-1?({"01.036":"obj2","03.022":"obj9","04.161":"obj28","05.060":"obj22","06.129":"obj12","07.030":"obj13","08.021":"obj3","08.042":"obj11","08.118":"obj4","09.021":"obj7","09.096":"obj6","10.116":"obj10","11.042":"obj5","12.078":"obj8","12.100":"obj1","13.150":"obj0"})[ref]:null,fxKey:fragment === 0 ? fxKey : null,
          localVoice:spoken[fragment-sayAt],
          ...loc,
          who,
          line,
          insert,
          hidden,
          clothes,
          relaxed,
          real,
          live,
          italic: copy.startsWith('*') && copy.endsWith('*'),
        })
      insert = ''
    }
  }
}

Object.assign(scraps, newScraps)

const interludes = {
  shelf: {
    place: 'room',
    label: 'Ryohashi’s hard drive',
    title: 'Back up / Back up',
    intro: 'The dates are intact. Everything in the column for names has gone white.',
    exit: 'Open the oldest file',
    records: [
      [
        'Birthday · 00:42',
        'A woman sings the first word. The boy in the room with her says she has to start when the other end picks up. She starts again. He says no, the other end. They laugh.',
        'Forty seconds of this. In the last two a man answers in a language I knew when I was little. I can’t get past the pleasure in his voice when he hears how many of us there are.',
      ],
      [
        'Day 312 · 4.125',
        'Missed the bus. Missed the appointment. Lost the little screw for my glasses. Ate a really good pear over the sink.',
        'Underneath the entry the old me has drawn a line in red and written “Don’t round up.” I sit here for ages trying to work out how much of that score is the pear.',
      ],
      [
        'Draft · No recipient',
        'Hey, you were right about the two stars. I went over there again and if you stand on the green box at the end of the street you can see them even with the porch light on. I’ll show you when you get back.',
        'There are four versions of this message. In the last one he’s taken out “when you get back.” In the first he’s put “I miss you” right up at the top, where he must have been able to see it all the time he was deciding whether to send it.',
      ],
    ],
  },
  forecast: {
    place: 'tide',
    label: 'Yumi’s weather log',
    title: 'In the back of the book',
    intro:
      'A day to a line until the pencil wore down. Some mornings she borrowed space from the index.',
    exit: 'Put the book away',
    records: [
      [
        'Clear · A visitor',
        'A girl came in while I was pretending to be asleep. She tried the dress on over her clothes. The zip stuck under her arm. It does that to me too.',
        'I got up to help. I was so pleased I could touch her that I caught her skin in the zip. She made me sit there holding a cold spoon under her arm. For a while the pair of us were furious. A very good day.',
      ],
      [
        'High water · Voices',
        'At night I can sometimes hear them having an argument about the air conditioning. One of them sleeps with a blanket on in the summer. The other one is always asking if she wants him to bring her a second one.',
        'I used to be on his side. Now I wish he’d just bring it.',
      ],
      [
        'Fine · Unidentified light',
        'A flash, another straight away. Quite a long gap before the third. There was a round dark spot on the ceiling afterwards.',
        'I made a little hole in the black paper and lined it up. If I sit still enough I can almost see what he saw when I turned the porch light off.',
      ],
    ],
  },
  ferry: {
    place: 'tide',
    label: 'The minutes before the call',
    title: 'The telephone is quiet',
    intro: 'There is time to do something else.',
    exit: 'Pick up the receiver',
    records: [
      [
        'Finish the chapter',
        'By the time the little girl got to the other bank she was fast asleep. Her mother paid the ferryman and slipped the change into the child’s pocket for her to find in the morning.',
        'I’d forgotten my mother used to do that. The dog in the picture is shaking himself dry. There are little commas all over the page.',
      ],
      [
        'Make tea',
        'It takes ages to get the water hot enough. Halfway through I realise I’m keeping an eye on the cup to see what I’ve been given.',
        'There’s a box on the shelf above me. I get it down. I can pick any of the bags. Two are stuck together. I have both.',
      ],
      [
        'Look for the light',
        'I go over to the wall and put my eye to the hole I made with the needle. I can see something moving. A small irregular shape in the light.',
        'It comes into focus when I take my eye away a little. A leaf. There’s a whole branch of them scraping against a window screen on the other side. I watch until the wind drops.',
      ],
    ],
  },
}

cast.w = [
  'William',
  'The investor',
  'A collector of railway views, especially the ones in which you can see the station from above.',
]
const newSets = {
  bank: ['Apple Steps', 'A · Along the quay', 'orders'],
  station: ['The eastbound platform', 'E · First train', 'orders'],
  hotel: ['Day Hotel', 'D · The room at the end', 'orders'],
  barber: ['The looking glass', 'B · Barber row', 'orders'],
  halt: ['The railway', 'Fourth circuit · After dark', 'street'],
  school: ['School Drive', 'The drinking fountain', 'street'],
  cottage: ['The yellow house', 'Beyond the slide', 'salt'],
  office: ['The ticket office', 'Tokyo · Street level', 'sunday'],
  studio: ['The copy shop', 'Morning · Limbo', 'sunday'],
  flat: ['Above the railway', 'Waseda · Early summer', 'street'],
  suite: ['Above the station', 'Tokyo · Friday night', 'table'],
  central: ['The twin towers', 'Central · Across the bridge', 'orders'],
  canal: ['The robot ward', 'The towpath', 'orders'],
  porch: ['The porch light', 'California · Last night of summer', 'sunday'],
}
for (const [k, [place, label, cue]] of Object.entries(newSets))
  places[k] = [place, label, label, cue]
const closeups = {
  clasp: 2,
  latch: 13,
  doodle: 14,
  straw: 15,
  seam: 16,
  ball: 17,
  wire: 18,
  glue: 19,
  pole: 20,
  queue: 21,
  axle: 22,
  repair: 23,
  flour: 24,
}
for (const [key, id] of Object.entries(closeups)) clues[key][4] = id
const positions = {
  name: [11, 77],
  tower: [22, 53],
  switch: [38, 65],
  form: [45, 35],
  desk: [9, 64],
  card: [55, 74],
  queue: [25, 51],
  axle: [87, 63],
  repair: [29, 75],
  flour: [25, 53],
  purse: [50, 81],
  clasp: [27, 80],
  latch: [94, 28],
  doodle: [43, 86],
  straw: [77, 74],
  seam: [47, 90],
  ball: [27, 44],
  wire: [68, 61],
  glue: [53, 58],
  pole: [35, 15],
  frame: [57, 65],
  photo: [86, 86],
  ticket: [50, 64],
  soda: [25, 62],
  film: [49, 63],
}
for (const [id, [x, y]] of Object.entries(positions)) {
  clues[id][2] = x
  clues[id][3] = y
}
