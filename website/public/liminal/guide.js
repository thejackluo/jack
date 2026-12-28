// Lexicon prose is deliberately independent of story events. Synonyms are matched only
// against displayed words. Related entries and map stops require their own discovery.
const lexicon = [
  [
    'r',
    'Ryohashi',
    'People',
    'r0',
    'Ryohashi|Ryo',
    'A tinkerer who keeps a piece of green felt cut to the exact shape of his glasses. He can spend a whole breakfast designing a lever. The trick, if you want a second piece of toast, is to eat it while he works.',
    'house clock felt',
  ],
  [
    'y',
    'Yumi',
    'People',
    't0',
    'Yumi',
    'She likes matcha, ice cream and unreasonably ordinary names for stars. The two red hairclips cross at her temple on purpose. Her favourite observing spot is wherever she happens to live.',
    'stars park cat',
  ],
  [
    'h',
    'Hiroto',
    'People',
    'h0',
    'Hiroto|Hiro',
    'Competitive enough to race somebody down the stairs without telling them. He counts on the joints of his fingers, three to a finger, thumb for a pointer. Handy when both hands have to stay behind his back.',
    'west meetings homehelp',
  ],
  [
    's',
    'Suzumi',
    'People',
    's0',
    'Suzumi',
    'A translator with a clean shirt for every occasion. She likes to read a line aloud with her back to the screen. Try getting a footstep into English before the camera cuts.',
    'captions west h',
  ],
  [
    'f',
    'Fuka',
    'People',
    'f0',
    'Fuka',
    'Left-handed, round glasses, very particular about glue. She’ll spend longer trimming a patch into the shape of a peach than she spent fixing the puncture. She likes to know which of her repairs have lasted.',
    'wheel peach diner',
  ],
  [
    'k',
    'Kakkeda',
    'People',
    'k0',
    'Kakkeda',
    'He can whistle through the gap in his teeth. He likes judo and okonomiyaki and has very strong feelings about a table that rocks.',
    'uni pancake father',
  ],
  [
    'w',
    'William',
    'People',
    'w0',
    'William',
    'A young investor with an eye for a good suit. He has a discreet way of paying for dinner. By the time the other person asks for the bill, he’s already been to the bathroom.',
    'central suite',
  ],
  [
    'boy',
    'Kevin’s Brother',
    'People',
    'obj11',
    'Kevin’s Brother|Kevin’s brother|KEVINSBROTHER',
    'A boy from the yellow house. Does business in fruit snacks and has better instincts about record keeping than most of his customers.',
    'guest bike cottage',
  ],
  [
    'jun',
    'Jun',
    'People',
    '',
    'Jun',
    'A local baseball enthusiast. If you mix up the shortstop and the third baseman, keep your afternoon free.',
    'west',
  ],
  [
    'father',
    'Kakkeda’s father',
    'People',
    'flat',
    'Kakkeda’s father|Kakkeda’s dad',
    'A man with a finely calibrated sense of level. Likes detective programmes and has been known to watch ahead.',
    'k window',
  ],
  [
    'ymum',
    'Yumi’s mother',
    'People',
    '',
    'her mother used to keep under the piano|her mother would pencil|her mother had looked up',
    'She has a method for studying a second language with a pencil, a paperback and a dictionary. Look up the word once. On the next page draw an arrow back to it.',
    'books',
  ],
  [
    'ydad',
    'Yumi’s father',
    'People',
    'porch',
    'her father’s office|her father’s business trips|my dad wanted',
    'Takes the long way round the radio dial to give someone a little privacy. Particularly fond of photographic prints.',
    'photo',
  ],
  [
    'rmum',
    'Ryohashi’s mother',
    'People',
    'kitchen-then',
    'his mother had taped|his mother had come in|your mum says',
    'A practical woman who knows what time people should be home for dinner. Keeps the tape in the same place.',
    'house',
  ],
  [
    'cook',
    'The old cook',
    'People',
    'shop-then',
    'the old man used to say|last human cook|last human employee',
    'A night cook. He has a way of sweeping the floor which requires the cooperation of everyone in the shop.',
    'diner b',
  ],
  [
    'woman',
    'The woman in the apron',
    'People',
    'station',
    'woman in a white apron|woman in an apron|woman with the trolley, filled',
    'She knows the route between the linen cupboard and the train. Her trolley has one loud wheel.',
    'hotel platform',
  ],
  [
    'porter',
    'The night porter',
    'People',
    'lane',
    'night porter',
    'Watches the entrance of a building on the corner. His working day lasts into other people’s breakfast.',
    'west homehelp',
  ],
  [
    'pair',
    'The woman from Alaska',
    'People',
    'wall',
    'woman from Alaska|woman kneeling in a garden in Alaska',
    'A gardener in a large hat. A little neat blue writing identifies the place in her photograph.',
    'photo',
  ],
  [
    'barber',
    'The barber',
    'People',
    'barber',
    'the barber|cut his hair',
    'He uses two mirrors, a little one and a big one. One is for the parts of your own head you can’t see.',
    'row',
  ],
  [
    'a',
    'S01',
    'Machines',
    'cassette',
    'S01',
    'A palm-sized companion on two wheels. The cassette window gives him a very expressive pair of eyes. More interested in the bottom of the page than in going to sleep.',
    'r books',
  ],
  [
    'b',
    'S02',
    'Machines',
    'cook',
    'S02',
    'A service unit in a kitchen apron. Possesses a long memory for small discrepancies in the till and an equally long memory for baseball scores.',
    'diner booth ginger',
  ],
  [
    'e',
    'E06',
    'Machines',
    'grip',
    'E06',
    'A recovery unit. There is an eye in its hand. To talk to one through a closed shutter you may have to lie on the floor.',
    'depot orders',
  ],
  [
    'homehelp',
    'Home help',
    'Machines',
    '',
    'home help|floor assistant|lilac bow',
    'A family of domestic machines. A home help can lift a sleeper, make a bed or run a familiar route. A bow or a strip of ribbon is a private addition.',
    'porter depot',
  ],
  [
    'van',
    'Recovery van',
    'Machines',
    'obj22',
    'van|twenty little lenses|recovery van',
    'A small fleet works the service roads. The windows are dark. On some models the line above the windscreen is made of lenses.',
    'depot west',
  ],
  [
    'wheel',
    'Electric unicycle',
    'Machines',
    'obj23',
    'one wheel|unicycle|a single wheel',
    'A single motorised wheel with a footplate on either side. Easy to park in a narrow lane. Difficult to explain to an insurance company.',
    'peach west',
  ],
  [
    'intake',
    'Intake chair',
    'Machines',
    'obj1',
    'intake chair|intake chairs',
    'A seat built to register very small movements. There is a difference between the space a hand has to travel and the effort it takes to move it.',
    'trial switch',
  ],
  [
    'cart',
    'Telepresence cart',
    'Machines',
    '',
    'telepresence cart',
    'A video call on wheels. It allows a visitor to make their own way round a room. Door sills take practice.',
    'central',
  ],
  [
    'world',
    'Limbo',
    'Terms',
    'road',
    'Limbo',
    'A name in the Tokyo papers for a place tailored to its occupant. The advertising tends to show a summer afternoon. Different people remember quite different afternoons.',
    'lottery happy',
  ],
  [
    'lottery',
    'The summer lottery',
    'Terms',
    'obj13',
    'lottery',
    'A public offer of an indefinite stay. The small print covers the research use of a visitor’s memories.',
    'world times',
  ],
  [
    'happy',
    'Happy World',
    'Terms',
    'beach-then',
    'Happy World',
    'A name for an especially inviting recreation. Sunlight and a good view are common. Each visitor would probably describe a different beach.',
    'world coast',
  ],
  [
    'clock',
    '08:55:23',
    'Objects',
    'room',
    '08:55:23|eight fifty-five and twenty-three',
    'The reading on a little wooden clock. Six red digits. A piece of brass falls against the wood once a second. Ryohashi put it there himself.',
    'house',
  ],
  [
    'felt',
    'Green felt',
    'Objects',
    'room',
    'green felt',
    'A soft material you can cut to fit a pair of spectacles. It keeps the arms from rattling on the bedside table.',
    'r',
  ],
  [
    'cat',
    'Sleeping cat',
    'Objects',
    'obj2',
    'dark red purse|sleeping cat|the cat was asleep|burgundy purse|the purse',
    'A burgundy coin purse with a mended ear. The little figure on the zip is an astronaut giving the world an incomplete thumbs-up.',
    'charms',
  ],
  [
    'charms',
    'The astronaut',
    'Objects',
    'obj14',
    'astronaut|space helmet',
    'A little figure made from acrylic. The hand is the most fragile part.',
    'cat',
  ],
  [
    'phone',
    'Cracked phone',
    'Objects',
    'obj12',
    'phone with a cracked corner|cracked phone|cracked screen',
    'A dark screen with one chipped corner. In the right light you can see over your own shoulder in it.',
    'van',
  ],
  [
    'contacts',
    'Address book',
    'Objects',
    'obj12',
    'contacts|eight hundred and eleven|thirty-first row',
    'A digital list with room for birthdays and favourites. A small star can be switched off with a single click.',
    'r',
  ],
  [
    'photo',
    'The prints',
    'Objects',
    'wall',
    'photographs|photograph|print another',
    'An album kept vertically. A little tape above the top edge lets the viewer lift a print without losing its place.',
    'double',
  ],
  [
    'books',
    'The king’s breakfast',
    'Objects',
    '',
    'girl with the sword|the king|His Majesty|girl was determined to kill',
    'A series of paperbacks about a girl who has very particular plans for a king. The order in which one reads the volumes has a considerable effect on the story.',
    'ymum',
  ],
  [
    'watch',
    'Winding watch',
    'Objects',
    '',
    'his watch|wristwatch',
    'A watch that has to be wound by hand. Loud enough to hear from the other end of a room.',
    'clock',
  ],
  [
    'stars',
    'Star charts',
    'Objects',
    'obj29',
    'star charts|the stars|astronomer|two stars|red torch|stars you could',
    'A neighbourhood census of visible stars. Observers use a red torch and a piece of dark paper. Streetlights count too, in their own way.',
    'y park',
  ],
  [
    'bike',
    'Red bicycle',
    'Objects',
    'obj3',
    'red bicycle|little bike|red handlebar',
    'A child’s bicycle with a brake lever a long way from the grip. On soft ground a handlebar leaves a very distinct circle.',
    'park',
  ],
  [
    'umbrella',
    'Beach parasol',
    'Objects',
    'obj4',
    'parasol|striped umbrella|rental place',
    'Red and yellow stripes. The rental desk wants a deposit. The wind has plans for it too.',
    'coast',
  ],
  [
    'ginger',
    'Pickled ginger',
    'Objects',
    'shop',
    'pickled ginger|jar of ginger',
    'Sharp, pink and served in a jar at the counter. Start with a small helping.',
    'diner',
  ],
  [
    'peach',
    'Peach patch',
    'Objects',
    'obj23',
    'peach-shaped|shape of a peach|small black peach',
    'A small, hand-cut repair with a leaf attached. The nick where the scissors started is part of the shape.',
    'f wheel',
  ],
  [
    'switch',
    'Red switch',
    'Objects',
    'obj1',
    'red button|red switch|red pushbutton',
    'A broad, shallow button made for a fingertip at rest. The rim has a crescent-shaped chip.',
    'trial',
  ],
  [
    'sheet',
    'Observer’s sheet',
    'Objects',
    'obj6',
    'observer’s sheet|handwritten sheet|first movement',
    'Ruled paper for recording hand movements. A pencil and a clear view of the hands matter more than good penmanship.',
    'trial switch',
  ],
  [
    'duplicate',
    'Kitchen duplicate',
    'Objects',
    'obj0',
    'kitchen duplicate|pink till roll|other copy|roll from the kitchen printer',
    'A kitchen keeps a second slip. Staff make marks on it while the customer gets on with eating.',
    'orders',
  ],
  [
    'ticket',
    'Yellow paper',
    'Objects',
    '',
    'yellow paper|yellow copy|the yellow slip|yellow one',
    'Thin paper used for a second impression. A fold can disappear if you smooth it out against your knee.',
    'hotel',
  ],
  [
    'trolley',
    'The hotel key',
    'Objects',
    'obj28',
    'long flat tag|key was sticking',
    'Green fob, brass key, directions on the reverse. A traveller is asked to leave it for the next person.',
    'hotel',
  ],
  [
    'guest',
    'Guest login',
    'Terms',
    'obj11',
    'guest network|guest login|guest account',
    'A way to borrow someone else’s internet connection. In some parts of California the going rate is a packet of fruit snacks.',
    'boy cottage',
  ],
  [
    'weather',
    'Heavy Weather',
    'Terms',
    'lamp',
    'Heavy Weather|lighthouse game|browser game about a lighthouse',
    'A two-player browser game. One player is out on a boat, the other has a lamp. A cereal box makes a serviceable screen between the players.',
    'guest laptop',
  ],
  [
    'laptop',
    'Purple laptop',
    'Objects',
    'obj8',
    'purple laptop|a laptop with a crack',
    'A portable computer. The crack in the display is almost as effective a divider as a cereal box.',
    'weather',
  ],
  [
    'trial',
    'Observer',
    'Terms',
    '',
    'observer|observers',
    'A person asked to watch another person attempt a small action and keep a record. Where you put the chair changes what you see.',
    'sheet intake',
  ],
  [
    'orders',
    'Last orders',
    'Terms',
    'shop',
    'last orders|last order accepted|posted closing time',
    'The last opportunity to ask for something from the kitchen. Service and closing are separate parts of a shift.',
    'diner',
  ],
  [
    'meetings',
    'The resistance',
    'Terms',
    '',
    'resistance|counterrevolutionaries',
    'Neighbourhood groups organised along delivery routes. A meeting requires a place to sit, tea and someone willing to write down the names.',
    'west four',
  ],
  [
    'captions',
    'Subtitles',
    'Terms',
    '',
    'subtitles|captions',
    'Lines of translation timed to the moving image. Sounds, speaking time and the width of the screen all compete for room.',
    's',
  ],
  [
    'pancake',
    'Okonomiyaki',
    'Terms',
    '',
    'okonomiyaki',
    'A savoury pancake made on a hot plate. Some people will cross Tokyo with one in a paper box.',
    'k',
  ],
  [
    'times',
    'Tokyo Times',
    'Terms',
    '',
    'Tokyo Times',
    'A newspaper. Watch for the questions the people in its surveys ask in return.',
    'lottery',
  ],
  [
    'limb',
    'Limbinal',
    'Terms',
    'central',
    'Limbinal',
    'A company in one of the twin towers. Some storeys are residential. Employees measure a promotion in floors and minutes of direct sun.',
    'central q',
  ],
  [
    'q',
    'Qbotics',
    'Terms',
    'central',
    'Qbotics',
    'The company in the second tower. A bridge between the buildings carries a great deal of early morning traffic.',
    'limb canal',
  ],
  [
    'house',
    'The workroom',
    'Places',
    'room',
    'his bedroom|bedside table|the workroom|the workbench',
    'A desk, a keyboard and a bed within reach of a wooden clock. There is a tree close enough to trouble the flyscreen.',
    'clock felt',
  ],
  [
    'double',
    'The double house',
    'Places',
    'wall',
    'double house|wall was covered with photographs|photograph room',
    'A low doorway, a candle and a wall used as an album. Watch your head.',
    'photo',
  ],
  [
    'park',
    'Kare Park',
    'Places',
    'park',
    'Kare Park|at the swings',
    'A small playground between the school and the houses. The bench faces the table. Somebody has scored the top of it with a sharp object.',
    'cottage school',
  ],
  [
    'cottage',
    'Yellow cottage',
    'Places',
    'cottage',
    'yellow house|yellow cottage',
    'A little place behind the slide. Close enough to the park to pick up the sound of the chains in a wind.',
    'park',
  ],
  [
    'school',
    'School Drive',
    'Places',
    'school',
    'School Drive|classrooms|elementary school',
    'A row of classroom windows at the right height for a carton of milk. The drinking fountain is set for a very short person.',
    'park',
  ],
  [
    'coast',
    'The Pacific',
    'Places',
    'beach',
    'the Pacific|the beach|the ocean',
    'A long stretch of California sand below a bluff. A few steps down to the water, a long climb back in wet sandals.',
    'umbrella',
  ],
  [
    'tokyo',
    'Tokyo',
    'Places',
    'cafe-then',
    'Tokyo',
    'A city of neighbourhoods stacked on top of one another. A road address and the floor you live on can be equally important directions.',
    'central west uni',
  ],
  [
    'central',
    'Central',
    'Places',
    'central',
    'Central|twin towers',
    'The district around the station and the towers. A person on a high floor can watch trains run under the buildings.',
    'tokyo limb q',
  ],
  [
    'uni',
    'Waseda',
    'Places',
    'room-then',
    'Waseda',
    'A university district. Student rooms double as workshops and a more than reasonable amount of equipment changes hands over breakfast.',
    'flat',
  ],
  [
    'west',
    'West Nine',
    'Places',
    'lane',
    'W9|West Nine',
    'One of a hundred northbound service alleys west of the centre. Read the stencil on the kerb. In this lane a rice cake shop keeps its lights on.',
    'four twelve meetings tokyo',
  ],
  [
    'four',
    'West Four',
    'Places',
    'lane-then',
    'West Four',
    'Another delivery route on the western side. Its regulars have strong views on who should pay for the tea.',
    'west',
  ],
  [
    'twelve',
    'East Twelve',
    'Places',
    '',
    'East Twelve|E12',
    'A route on the eastern side of the city. If you have a form you cannot get anybody to sign, someone here may know what to do.',
    'west',
  ],
  [
    'canal',
    'The robot ward',
    'Places',
    'canal',
    'robot ward|along the canal|towpath',
    'An autonomous district on the water. People step off at a painted line. The towpath continues past it.',
    'depot wheel',
  ],
  [
    'depot',
    'The depot',
    'Places',
    'obj22',
    'the depot|east depot|impound list',
    'A place to collect a vehicle, a machine, or a receipt for one. Keep the number on the tag.',
    'canal van',
  ],
  [
    'diner',
    'Gyudon no Sato',
    'Places',
    'shop',
    'Gyudon no Sato',
    'A rice bowl shop between a pharmacy and some scaffolding. A glass upside down at the counter holds a seat.',
    'booth cook orders',
  ],
  [
    'old',
    'Hoshinoya',
    'Places',
    'shop-then',
    'Hoshinoya',
    'The name on an old sign. The holes that held the letters are easier to see in the rain.',
    'diner',
  ],
  [
    'booth',
    'Booth three',
    'Places',
    'shop',
    'booth three|booth 3',
    'A draughty place to sit. Put your cheek to the window and you can see the tram stop.',
    'diner',
  ],
  [
    'basement',
    'The prep room',
    'Places',
    'basement',
    'the basement|old prep room',
    'A workbench beneath a shop. The high window lets onto a drain. Old cartons absorb the smell of whatever is being cooked upstairs.',
    'diner',
  ],
  [
    'flat',
    'Eighth-floor flat',
    'Places',
    'flat',
    'eighth floor',
    'A pair of white curtains above the railway line. The local and the express look much alike until one of them stops.',
    'window',
  ],
  [
    'window',
    'Open window',
    'Terms',
    'flat',
    'open window|shut the window',
    'An ordinary request that can take a good deal of work if the window is across the room.',
    'flat',
  ],
  [
    'suite',
    'The station hotel',
    'Places',
    'suite',
    'hotel over the station|private dining room',
    'A dining room with a piano and a window overlooking trains. An excellent place for a quiet meeting.',
    'central',
  ],
  [
    'landing',
    'A · Apple Steps',
    'Places',
    'bank',
    'Apple Steps|river steps|landing stage|letter A at the bottom',
    'In Avel the ferry waits while a bowl sits upside down on the landing. The market boys use it to collect bruised apples between crossings.',
    'row courts',
  ],
  [
    'row',
    'B · Barber row',
    'Places',
    'barber',
    'barber chairs|barber row|barbershop',
    'Seven shops along the water. The mirrors are set at slightly different angles. Behind one of the shops the air is very dry.',
    'barber landing courts',
  ],
  [
    'courts',
    'C · The courts',
    'Places',
    'bank',
    'badminton courts|at C the buildings',
    'Public baths downstairs and badminton upstairs. A shopping street reaches the roof from the other side of the hill.',
    'row platform',
  ],
  [
    'hotel',
    'D · Day Hotel',
    'Places',
    'hotel',
    'Day Hotel',
    'Two beds, one telephone and an excellent supply of breakfast trays. The rooms are connected by a corridor lined with rubber door wedges.',
    'trolley woman platform',
  ],
  [
    'platform',
    'E · Eastbound',
    'Places',
    'station',
    'five green gates|eastbound platform|letter E on it',
    'A platform on the roof. Five green gates stand under a clock with no hands. You can see the landing from up here.',
    'landing hotel courts',
  ],
  [
    'office',
    'The ticket office',
    'Places',
    'office',
    'old ticket office|ticket office',
    'An old fare board, a window and a counter low enough for a child to reach.',
    'west',
  ],
  [
    'studio',
    'Copy shop',
    'Places',
    'studio',
    'copy shop',
    'A small printer’s shop. Light from the street falls obliquely across the counter. Good for looking at old paper.',
    'photo',
  ],
]

const entries = new Map(lexicon.map(e => [e[0], e]))
const named = Object.fromEntries(
  lexicon.flatMap(([id, , , , keys]) =>
    keys.split('|').map(k => [k.toLowerCase().replaceAll('’', "'"), id])
  )
)
const terms = new RegExp(
  '\\b(?:' +
    Object.keys(named)
      .sort((a, b) => b.length - a.length)
      .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll("'", "[’']"))
      .join('|') +
    ')\\b',
  'gi'
)
const wordId = word => named[word.toLowerCase().replaceAll('’', "'")]
const unlocked = new Map((get('lex', []) || []).filter(([id]) => entries.has(id)))
let openAlerts = new Set(get('newLex', []).filter(k => unlocked.has(k)))
function refreshGuide() {
  $$('[data-action="guide"]').forEach(el => {
    el.classList.toggle('hasNew', openAlerts.size > 0)
    el.setAttribute(
      'aria-label',
      'Encyclopedia' + (openAlerts.size ? ', ' + openAlerts.size + ' new' : '')
    )
  })
}
function discover(text, where) {
  let changed = false
  for (const hit of text.matchAll(terms)) {
    const id = wordId(hit[0])
    if (!id || unlocked.has(id)) continue
    if ((id === 'ymum' || id === 'ydad') && !unlocked.has('y')) continue
    unlocked.set(id, where)
    openAlerts.add(id)
    changed = true
  }
  if (changed) {
    put('lex', [...unlocked])
    put('newLex', [...openAlerts])
    refreshGuide()
  }
}
refreshGuide()
let seenObserver
function observeText(ch) {
  seenObserver?.disconnect()
  if (preview) return
  // Mark text spans, never whole pages or the text of off-screen search results.
  const root = $('#prose'),
    walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  seenObserver = new IntersectionObserver(
    batch => {
      if (view !== 'reader' || preview || modal.open || root !== $('#prose')) return
      for (const it of batch)
        if (it.isIntersecting && it.intersectionRatio > 0.32) {
          discover(it.target.textContent, ch.id)
          seenObserver.unobserve(it.target)
        }
    },
    { root: pages, threshold: [0, 0.33, 0.8] }
  )
  for (const node of nodes) {
    let pos = 0
    const s = node.textContent,
      frag = document.createDocumentFragment()
    for (const m of s.matchAll(terms)) {
      const id = wordId(m[0])
      if (!id) continue
      frag.append(s.slice(pos, m.index))
      const span = document.createElement('span')
      span.textContent = m[0]
      span.dataset.term = id
      frag.append(span)
      pos = m.index + m[0].length
    }
    if (pos) {
      frag.append(s.slice(pos))
      node.replaceWith(frag)
    }
  }
  // Defer measurement until reader scroll restoration and image layout have settled.
  requestAnimationFrame(() => {
    if (root !== $('#prose') || preview || view !== 'reader') return
    const observed = new Set()
    root.querySelectorAll('[data-term]').forEach(t => {
      const id = t.dataset.term
      if (!observed.has(id)) t.classList.add('firstMention')
      observed.add(id)
      seenObserver.observe(t)
    })
    const title = $('#page h1')
    if (title) seenObserver.observe(title)
  })
}
document.addEventListener('click', e => {
  const inline = e.target.closest('[data-term]')
  if (inline && view === 'reader' && !preview && !window.getSelection()?.toString()) {
    discover(inline.textContent, currentBook()[idx].id)
    guideArticle(inline.dataset.term)
  }
})
function iconFor(id) {
  const [, name, kind, img] = entries.get(id)
  if (img) return `<img class="lexicon-thumb" src="${art(img)}" alt="">`
  return `<b class="lexicon-thumb">${esc(name[0])}</b>`
}
function guideCard(id) {
  const [, name, kind] = entries.get(id)
  return `<button class="lexcard" data-article="${id}">${iconFor(id)}<span>${esc(name)}<small>${kind}${openAlerts.has(id) ? '　·　New' : ''}</small></span></button>`
}
function linkArticles(back) {
  $$('[data-article]').forEach(btn => (btn.onclick = () => guideArticle(btn.dataset.article, back)))
}
function guideArticle(id, back = () => guideIndex()) {
  if (!unlocked.has(id)) return
  const [, name, kind, img, , copy, related] = entries.get(id)
  openAlerts.delete(id)
  put('newLex', [...openAlerts])
  refreshGuide()
  const links = related.split(' ').filter(k => unlocked.has(k))
  const ch = unlocked.get(id)
  const label = /^\d+$/.test(ch) ? (ch === '00' ? 'Prologue' : 'Chapter ' + ch) : 'Field notes'
  const portrait = cast[id] && !cast[id][3]
  panel(
    name,
    `<section class="article"><button class="indexBack" id="lexBack">${icon('left')} Encyclopedia</button>
    ${img ? `<img class="plate ${portrait ? 'portrait' : img.startsWith('obj') || kind === 'Machines' ? 'prop' : ''}" src="${art(img)}" alt="">` : ''}
    <div class="small kicker">${kind}　·　First seen in ${esc(label)}</div>
    <p>${esc(copy)}</p>
    ${links.length ? `<h3>See also</h3><div class="lexgrid">${links.map(guideCard).join('')}</div>` : ''}
    </section>`,
    true
  )
  $('#lexBack').onclick = back
  linkArticles(back)
}
function mapFragment() {
  const routes = [
    ['landing', 'row', 'courts', 'hotel', 'platform'],
    ['four', 'west', 'central', 'twelve', 'canal'],
  ]
  return (
    routes
      .map((route, i) => {
        const open = route.filter(id => unlocked.has(id))
        if (!open.length) return ''
        const marks = route
          .map((id, n) => {
            const x = 42 + n * 120,
              y = (i ? [88, 88, 46, 46, 84] : [74, 45, 97, 55, 78])[n]
            return unlocked.has(id)
              ? `<g><circle cx="${x}" cy="${y}" r="16" fill="#1c5864" stroke="#f2ebd6" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" fill="white">${i ? ['4', '9', 'C', '12', 'R'][n] : 'ABCDE'[n]}</text></g>`
              : `<circle cx="${x}" cy="${y}" r="4" fill="#7f918d"/>`
          })
          .join('')
        return `<section class="route"><header>${i ? 'Delivery routes · west to east' : 'Avel · on foot'}</header><svg viewBox="0 0 565 134" aria-hidden="true"><path d="${i ? 'M439 -12 L443 47 L485 78 L480 152' : 'M-10 114Q130 87 165 105T356 93T590 108'}"  stroke="#a5d7df" stroke-width="23" fill="none"/><path d="${i ? 'M42 88 H162 L205 46 H402 L462 84 H522' : 'M42 74L162 45L282 97L402 55L522 78'}"  fill="none" stroke="#1c5864" stroke-dasharray="4 4" stroke-width="2"/>${marks}</svg><div class="stops">${route.map(id => (unlocked.has(id) ? `<button data-article="${id}">${entries.get(id)[1]}</button>` : '<span></span>')).join('')}</div></section>`
      })
      .join('') || '<p>The first route will appear when you find its streets.</p>'
  )
}
function guideIndex(filter = 'All', needle = '', scroll = 0) {
  panel(
    'Encyclopedia',
    `<div class="guide"><p class="muted">${unlocked.size} entries found · New words appear as you read or play.</p>
    <input type="search" id="lexSearch" placeholder="Search discovered entries" aria-label="Search discovered entries" autocomplete="off">
    <div class="categories">${['All', 'People', 'Machines', 'Places', 'Objects', 'Terms', 'Map'].map(k => `<button data-filter="${k}">${k}</button>`).join('')}</div>
    <div id="lexList"></div></div>`,
    true
  )
  const input = $('#lexSearch'),
    list = $('#lexList')
  input.value = needle
  function populate() {
    const words = input.value.trim().toLowerCase().replaceAll('’', "'")
    const ids = [...unlocked.keys()]
      .filter(id => {
        const [, name, kind, , key, copy] = entries.get(id)
        return (
          (filter === 'All' || filter === kind) &&
          (name + ' ' + key + ' ' + copy).toLowerCase().replaceAll('’', "'").includes(words)
        )
      })
      .sort(
        (a, b) =>
          Number(openAlerts.has(b)) - Number(openAlerts.has(a)) ||
          entries.get(a)[1].localeCompare(entries.get(b)[1])
      )
    $$('[data-filter]').forEach(btn =>
      btn.setAttribute('aria-pressed', String(filter === btn.dataset.filter))
    )
    list.innerHTML =
      filter === 'Map'
        ? mapFragment()
        : ids.length
          ? `<div class="lexgrid">${ids.map(guideCard).join('')}</div>`
          : `<p>${unlocked.size ? 'No matching entries yet.' : 'The pages are still blank. Read the opening or start the visual novel to collect your first entry.'}</p>`
    $$('[data-article]').forEach(
      btn =>
        (btn.onclick = () => {
          const pos = modal.scrollTop
          guideArticle(btn.dataset.article, () => guideIndex(filter, input.value, pos))
        })
    )
  }
  input.oninput = () => {
    if (filter === 'Map') filter = 'All'
    populate()
  }
  $$('[data-filter]').forEach(
    btn =>
      (btn.onclick = () => {
        filter = btn.dataset.filter
        input.value = ''
        populate()
      })
  )
  populate()
  modal.scrollTop = scroll
}
actions.guide = () => guideIndex()
