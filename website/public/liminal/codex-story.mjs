// Editorial readings of the published volume. These are starting points for the author.
const readings = [
  [
    'The street gives the girl a tiny task. Put a word to the weather before the sign changes again. Counting paces gives her something to do even when the name of the thing above her has gone.',
    'When the counter returns, what can change before anybody takes a step?',
  ],
  [
    'Ryohashi can count the intervals more easily than he can say who might be on the other side. The hand makes the possibility of a second person much harder to dismiss.',
    'If the sound is a message, who can reproduce the pause?',
  ],
  [
    'The survey offers a private world. Seventy-three people ask for company. The people designing the offer get to decide whether company means an independent visitor or something the world can supply.',
    'What is the cheapest signal two real visitors could exchange?',
  ],
  [
    'The visitor has to decide how to talk to a man who knows how to use his kitchen but cannot introduce her. Giving him a name would settle very little about what they once meant to each other.',
    'What could the two of them recognise independently?',
  ],
  [
    'Ryohashi treats his memory of Kakkeda as evidence that the girl is concealing something. He tries to make her account for a part of his life she has yet to live. His grip gives the mistake a physical cost.',
    'Can he tell her exactly what he did without asking her to reassure him?',
  ],
  [
    'Ryohashi turns a walk into a controlled trial. If the device measures distance, the garden ought to count too. The neat figures on the page leave him with a stranger problem than a broken meter.',
    'What decision accompanies a circuit of the street?',
  ],
  [
    'There is no need to hail the boat. A boy turns a bowl over while a woman is still doing up her coat. The whole landing knows to wait for a passenger the crew cannot yet see.',
    'Who will remember this when a voice cannot get through?',
  ],
  [
    'The order matters. This time he asks and waits for her to supply the answer. A piece of paper can hold on to what he learns even if he loses the circumstances of learning it.',
    'What can survive another failure of recognition?',
  ],
  [
    'Hiroto has just helped carry a machine up the very stairs that commemorate equality. From the fence he can see customers buying rice cakes in the air. Below, a service unit has to find a way around the damaged road.',
    'Who gets to choose a route, and who bears the cost of the detour?',
  ],
  [
    'A drawing on the back of a slip directs Hiroto to the old prep room. The name on the terminal puts someone he knows inside the intake procedure. A warning names the unit that can remove the file.',
    'How much can they establish before E06 gets inside?',
  ],
  [
    'E06 is outside the preparation area. S02 has a timestamp, two customers and an order for one small rice. A recovery team now has to wait on the kitchen that normally takes instructions from everybody else.',
    'Who gets to decide when service is complete?',
  ],
  [
    'The kitchen has a paper trail of its own. A request made before this confrontation means that the terminal and the drive are no longer the only places to look for what happened.',
    'Can a second copy prove that somebody revised a decision?',
  ],
  [
    'S01 gets the number of taps right. Listening to the space between them gives Ryohashi a way to test an otherwise convincing imitation without first recovering the original memory.',
    'What would another player know that a companion could only infer?',
  ],
  [
    'A box puts a hard limit on the town. When Carmel will not fit, the children have to choose which details of one another’s lives to carry into Avel. Those choices become a means of recognising the place years later.',
    'Which borrowed detail could only have come from the other child?',
  ],
  [
    'The rental belongs to an ordinary afternoon they can both remember. Kakkeda belongs to another period entirely. A debt small enough to laugh at establishes the limits of the testimony Ryohashi can ask for.',
    'How should he change his questions now that he knows when she is?',
  ],
  [
    'Kakkeda and his father can share an opinion about a detective series. Closing a window still depends on somebody noticing a movement at the right moment. A missed request has immediate consequences in this room.',
    'Who can afford to sit through every pause?',
  ],
  [
    'Yumi separates the first movement from contact. Compare the sheet with the film and the viewer loses forty-seven seconds in which an uncertain movement could become an answer. Whoever selects the cut controls what the audience believes it saw.',
    'Where is there a record that the film editor could not shorten?',
  ],
  [
    'A kitchen can start preparing the likely dish after three seconds because it can still receive a correction. Move that prediction into intake and the same timing now affects who speaks for a sleeper.',
    'Where does the correction go once the person is admitted?',
  ],
  [
    'Yumi checks the date against a piece of coast she can picture in bad weather. The remembered damage to the tower gives her a test independent of the date the world supplies.',
    'What else in this place belongs to somebody else’s preferred day?',
  ],
  [
    'The prompt specifies two guests at booth three. Yumi can reach the order even though she cannot explain herself across the divide. A small change on a kitchen ticket gives the people outside a result they can inspect.',
    'How can the kitchen distinguish an intentional correction from a fault?',
  ],
  [
    'At dinner William tries to put a price on a particular afternoon. The aquarium matters because he can buy the circumstances of the visit and still have no way to know what she thought of him.',
    'What would it cost him to accept an answer he dislikes?',
  ],
  [
    'Access tonight would let the group act while time still matters. Surrendering the originals would give the people who control admission custody of the evidence as well. Hiroto has made an urgent bargain on another person’s behalf before.',
    'What can they disclose while protecting the people named on the forms?',
  ],
  [
    'Hiroto and Suzumi agree to be identifiable in an account that shields other names. The signatures let a reader ask who is willing to stand behind the account and who is still exposed by it.',
    'Who will answer the first stranger who brings a similar record?',
  ],
  [
    'Hiroto has to decide while Ryohashi cannot be consulted. An extension sounds modest when measured by the clock beside the bed. The first question Ryohashi asks about school puts the lost years on a scale a friend can understand.',
    'Who had authority to spend that hour?',
  ],
  [
    'The two rates become legible together at the till. A delay that barely registers on one side holds enough time for ordinary life to continue on the other. Waiting for more evidence now has a measurable human cost.',
    'How long does a hesitation outside last for the person inside?',
  ],
  [
    'The kitchen needs an answer it can authenticate. A game built for two can carry a small input between players. The duplicate provides a way to compare what was predicted with what somebody chose later.',
    'How can the person at the other end demonstrate that they are free to stop?',
  ],
  [
    'Ryohashi has enough of the sequence back to name the harm. Yumi asks what he will do next. Her question leaves responsibility for the next action with him.',
    'Can he listen without trying to arrange her response?',
  ],
  [
    'Yumi asks to be the person who ends the conversation. The only useful way to grant the request is to leave her alone with a working control. The people listening lose their connection when she succeeds.',
    'What does the silence establish, and what remains unknown?',
  ],
  [
    'At 23:40:58 the drive, terminal, switches and forms go into E06’s custody. Suzumi asks for a receipt. Outside, Fuka has the printer roll up her sleeve. S02 wants to go too, and the step is high enough to require help from a passing driver.',
    'Which witness can account for the paper after the equipment leaves?',
  ],
  [
    'Ryohashi decides he is prepared to leave alone. The meter registers seven before his feet move. Hanging the seat takes several attempts. A decision and the work of carrying it out have quite different durations.',
    'Why keep the failed first attempt to hang the swing?',
  ],
  [
    'Suzumi can name five people who cover languages she cannot. The disused fare window has room for Fuka’s drawers and soldering iron. The proposal begins to look like a place somebody can actually walk into.',
    'What happens when the first visitor cannot describe the problem in words?',
  ],
  [
    'Hiroto offers a regular appointment with a definite end. Ryohashi’s mother hears the end of the arrangement and asks about the following Sunday. A promise made for an emergency has quietly become part of a household routine.',
    'What obligation survives a successful rescue?',
  ],
]
const side = [
  [
    'helpStairs',
    69,
    'Friday · 8:15 pm',
    '05.002 05.003 05.014 05.019 05.022 05.031a',
    'The machine on the stairs',
    'Hiroto stops to help a widow move the machine that still arrives to turn her husband in bed.',
    'Her husband died in March. The bed has gone, but the route remains active. They leave the machine with the porter. Hiroto puts six in his calendar before realising he never asked for the woman’s name.',
    'A promise gives Hiroto somewhere to be after the night at the shop.',
    'What will he ask the machine itself?',
    'h homehelp porter west rights',
    'care',
  ],
  [
    'vanEscape',
    70,
    'Friday · West Nine',
    '05.106 05.107 05.110 05.123 05.127 05.128 05.129 05.135',
    'Hiroto loses his jacket',
    'A black car passes for the second time. Hiroto recognises the bank of lenses above the windscreen and sends Suzumi inside.',
    'He throws a wet ashtray at the eye in the doorway. Interference leaves him reaching into darkness. A retrieval unit only has to hold out its arm and wait for him to step into its grip.',
    'He slips out of his jacket and takes the upward stair. He spends the next hour trying to get back into West Nine.',
    'Which part of the pursuit can Hiroto recognise because of his old work?',
    'van h s west',
    'authority',
  ],
  [
    'glassSignal',
    73,
    'Tokyo · shop counter',
    '11.025 11.028 11.031 11.036 11.039 11.042b',
    'The glass turns over',
    'A falling tumbler interrupts the people downstairs. On the wet counter a second glass stands upside down.',
    'The observer equipment can move things on the counter. The glass turns over and the order button sinks into its housing. Fuka bends down to inspect the surface at eye level.',
    'The kitchen has a physical sign that someone may still be operating the controls.',
    'Can the people in the kitchen learn the difference between a signal and an accident?',
    'f y h diner booth ferry',
    'evidence',
  ],
  [
    'helpChoice',
    90,
    'Saturday · 5:58 am',
    '14.017 14.018 14.021 14.025 14.026 14.028 14.033 14.034',
    'The home help chooses a destination',
    'Hiroto gets back to the porter two minutes early. He and the home help mean different things by home.',
    'The repair depot closed two years ago. A belt once made a terrible noise there, but that is no longer the trouble. Asked why it wants to return, the machine spells out two words. The man.',
    'The porter has saved coins for the lift. Hiroto takes out his phone. The right to choose an address has become a problem of finding somebody and paying a fare.',
    'Who can turn a legal right into a journey?',
    'h porter rights homehelp depot',
    'care',
  ],
]
// Place, setting, history and passages. Relationships are bidirectional in the index.
const world = {
  homehelp: [
    'Domestic service',
    'A home help can turn a patient in bed, change the bedding and travel a regular route. The unit on the West Nine stairs has a broad plate with a lilac bow. One end fits the trolley. The other sticks out beyond the handle, so the load comes apart every time a wheel clears a step.',
    'The man it attended died in March. At six every morning the machine still tries to lift him. His widow has had the bed removed. On Friday Hiroto helps her take the unit to a night porter, who starts looking for a socket.\n\nOn Saturday the machine greets Hiroto by telling him he is early. It wants to return to a closed repair depot. The belt a man once fixed there is quiet now. It wants to see the man. The porter has been saving lift money while they talk.',
    '05.002 05.003 05.019 05.022 05.031a 14.017 14.021 14.025 14.026 14.028 14.033 14.034',
    'h rights west porter depot',
  ],
  van: [
    'Tokyo · service roads',
    'Hiroto recognises a recovery vehicle by the twenty lenses above its windscreen. He once watched the heat signatures they produced on night duty. A child riding on a parent’s shoulders could confuse the count. The crew can follow a target as far as a darkened doorway.',
    'When the black car passes again, a point of light appears on the ceiling beside Suzumi. Hiroto throws a ceramic ashtray at the eye coming through the gap. A burst of interference buys a retrieval unit time to catch his jacket. He abandons it on the stairs.\n\nFuka remembers a different part of a recovery journey. She compares the time on the depot roof with the much worse interval in the van. Neither detail tells us that the same vehicle made both trips.',
    '05.106 05.107 05.108 05.115 05.123 05.127 05.128 05.129 06.102',
    'h f s depot west',
  ],
  world: [
    'Private simulation',
    'A sleeper supplies much of the material for a private world. Ryohashi’s neighbourhood joins Japanese timber to California stucco. A street can repeat while the person walking it keeps a record of each circuit.',
    'A survey records seventy-three requests for company. The difficulty of joining entire worlds leaves room for a narrower possibility. The same channel that once carried a second player’s input can carry a choice.',
    '01.083 01.108 02.004 04.061 13.002 13.008',
    'chip core r y county second',
  ],
  house: [
    'Limbo · the street',
    'A clock, desk and computer are within a few steps of the bed. The surface of the desk gives Ryohashi a place to keep small pieces of physical evidence.',
    'Ryohashi wakes able to use familiar things. The long address book on his computer exposes how little of the life behind them he can recover. A pattern under the floor supplies his first reason to listen for somebody else.',
    '01.001 01.017 01.045 01.050',
    'r county meter',
  ],
  double: [
    'Limbo · residential street',
    'Two buildings share six feet of living room. A drainpipe from a Californian bungalow runs into the window of a timber house. Only one of the buildings has a front door.',
    'Ryohashi notices the paler rectangle where a number used to be. A wet mark on the step is small enough to measure against his thumbnail. He knocks and discovers he can no longer judge how long courtesy requires him to wait.',
    '01.107 01.108 01.109 01.110 01.111 01.112',
    'r county',
  ],
  park: [
    'Orange County · also in Limbo',
    'The split slide, revolving blocks and swing chains make the park recognisable in a photograph even when one seat is missing. A loose chain catches on the upright.',
    'As children, two players discover that a borrowed network just reaches the second swing on its forward stroke. They quietly abandon the first. Much later Ryohashi takes a swing indoors and pulls both hooks out of the plaster on his first attempt.',
    '01.092 01.093 03.028 08.020 08.027 08.027a 14.009',
    'r y boy guest county',
  ],
  cottage: [
    'Limbo · opposite the house',
    'A yellow building across the street serves as a fixed point when other features of the neighbourhood prove harder to place. It is visible from the upper floor.',
    'An after-dinner inspection brings Ryohashi and his companion upstairs. What they can actually see from there is the cottage. The desk chair becomes part of the investigation.',
    '07.117',
    'house r a',
  ],
  school: [
    'The street · school grounds',
    'Classrooms cast separate pools of shade along the pavement. A four-square court is drawn on the concrete. Small objects remain visible through the classroom windows.',
    'The girl takes Ryohashi’s glasses and cleans them. The way the view changes when he puts them back matters on a street where familiar shapes have already deceived him. He later allows for the slope by the school in his calculations.',
    '02.060 02.063 02.066 02.109 04.063',
    'y r county',
  ],
  coast: [
    'California · shore and bluff',
    'The distance down to the sea looks quite different from the foot of the bluff. Sand can travel back up in clothing. The coast gives the characters a supply of small, portable tests of memory.',
    'Ryohashi preserves grains of sand. Yumi later checks a much larger landmark against the storm damage she remembers. The state of the lifeguard tower puts the date of the reconstruction in doubt.',
    '04.053 10.116 10.145 10.163',
    'carmel county r y',
  ],
  tokyo: [
    'Japan · August 2030',
    'The market bridge carries shoppers between two corporate towers. At street level a service machine negotiates a damaged road. A canal and a separate crossing divide workers even within the machine population.',
    'By the time Hiroto crosses West Nine, three people in four live in Limbo. Beds travel in vans and a hospital site houses cooling equipment. The same network that sustains the sleepers has become an improvised transport system.',
    '05.001 05.058 05.059 05.069 05.144',
    'central west canal cooling bridge h',
  ],
  central: [
    'Tokyo · station district',
    'Railway lines run under the high buildings. The towers of Limbinal and Qbotics are connected well above street level by a market where people queue under red lanterns.',
    'The district brings admission, administration and money into close proximity. What the family authorised at Central becomes a question at the station hotel when the group asks who can speak for Yumi.',
    '05.069 11.047 11.100 11.105',
    'tokyo bridge suite limb q ydad',
  ],
  uni: [
    'Tokyo · university',
    'An iron borrowed from a neighbouring room is enough to bring Hiroto into Ryohashi’s orbit. The government course and the student exhibition put future officials close to an experimental ordering system.',
    'The kitchen demonstration allows the operator to start early and revise a guess. In the hotel, an offer from Kakkeda reminds Hiroto of the terms he accepted for a friend at Waseda.',
    '09.024 09.093 09.094 11.124',
    'h r k ministry',
  ],
  west: [
    'Tokyo · western service routes',
    'The stairs carry a polished plaque celebrating the Eleventh Amendment. On the plaque a person and a machine climb together. On the actual stairs a widow holds a trolley while Hiroto tries to balance the load.',
    'W9 pays for its tea and keeps watch over machines that might return to a depot. After the pursuit Hiroto spends an hour trying to regain the neighbourhood. His unfinished errand brings him back to the porter before six.',
    '05.002 05.010 05.014 05.042 05.135 14.017',
    'tokyo h porter homehelp meetings four',
  ],
  four: [
    'Tokyo · western service routes',
    'West Four is close enough to share organising problems with W9. Collective spending reaches down to the cost of refreshments at a meeting.',
    'Hiroto loses West Four over the rule about paying for tea. During a fare increase a mother sends her son to his piano lesson tucked into one of the empty hospital beds travelling by van.',
    '05.042 05.059',
    'west h meetings',
  ],
  twelve: [
    'Tokyo · eastern service routes',
    'One of Hiroto’s contacts here knows how to handle a domestic service assignment that has outlived its purpose. Access depends on reaching a particular person.',
    'The call catches her in the bath. She cannot take up the matter before nine the following morning. The home help is due back at six. Those three hours explain why a porter has to find somewhere to put it.',
    '05.019 05.021 05.022 05.031a',
    'h west homehelp',
  ],
  canal: [
    'Tokyo · canal district',
    'The right to live across the water creates a morning commute. Pale cement collects on wheels going out and kitchen grease collects on the journey back. There is a place to scrub in.',
    'Hiroto has seen which machines take the bridge and which use the towpath. Fuka points out that the brushes offer a way to send a request without the company seeing who asked.',
    '05.144 05.150 05.151',
    'tokyo h f rights advisers',
  ],
  depot: [
    'Tokyo · machine transport',
    'The active depot has an impound list. A separate repair address survives in a home help’s memory two years after closure. The word depot alone cannot tell a driver where to take it.',
    'Two people are sent to check the list while the hospitals are searched. Fuka recalls half an hour on a depot roof. The later conversation at the porter’s desk concerns a repairman and a noisy belt.',
    '05.063 06.102 14.026 14.028 14.033',
    'f h van homehelp',
  ],
  diner: [
    'Tokyo · rice bowl shop',
    'A customer entering from the street sees the counter, booths and an old service unit in a stained apron. A sketch on the back of a slip gives a second plan of the building, down the stairs and under the sink.',
    'The old Hoshinoya letters have been taken down. Their holes still show when it rains. S02 keeps the kitchen active with an order accepted two seconds before half past eleven. Eleven minutes later E06 removes the equipment. The printer roll leaves separately.',
    '05.184 05.187 06.027 11.031 13.175 13.176',
    'b f e h old booth basement duplicate',
  ],
  old: [
    'Tokyo · former shop sign',
    'Screw holes above the current lettering preserve the outline of an earlier name. Rain makes the fastenings easier to pick out.',
    'The name is still legible as a trace when Fuka stands outside with the kitchen paper in her sleeve. The shop has changed names while the marks on the frontage have survived.',
    '13.175 13.176',
    'diner f duplicate',
  ],
  booth: [
    'Gyudon no Sato · dining room',
    'The window seat is close enough to the glass for a customer to watch the tram stop. The kitchen identifies the table by a number, a guest count and a portion size.',
    'A regular rice order for two appears to Yumi. Her correction gives the people in the restaurant an action to compare with the ticket. The movement of a glass and an order button supplies a second sign of contact.',
    '10.186 10.188 11.036 11.039',
    'diner b y',
  ],
  basement: [
    'Gyudon no Sato · downstairs',
    'The old preparation room contains the terminal. The route to it is drawn on a slip of paper with a separate mark under the sink. A grille connects the work space to the street.',
    'Hiroto learns the observer’s name downstairs. When a recovery unit reaches the preparation area, the kitchen upstairs is still serving. The boundary between the two rooms buys the people below time.',
    '05.187 05.195 05.197 06.023 06.027 06.047',
    'diner f h e',
  ],
  flat: [
    'Tokyo · above the railway',
    'The railway lies below a room with white curtains. When the curtains lift in the heat the people inside can see movement at the window that the observer has to interpret.',
    'Kakkeda visits his father here. They watch detective stories together. A simple request about the window becomes a test of how well a visitor can read another person’s movements.',
    '09.052 09.053 09.056 09.059',
    'k father window',
  ],
  suite: [
    'Tokyo · station district',
    'A piano, passing trains and the arrangement of the seats matter to Kakkeda, who has been preparing the dinner since February. Despite the view he arranged, William sits with his back to the window.',
    'The discussion moves from the price of an afternoon at an aquarium to custody of the originals. Kakkeda offers access for one night. The dinner ends with the question of what Hiroto and Suzumi will put their names to.',
    '11.047 11.049 11.051 11.074 11.121 11.141',
    'central w k h s',
  ],
  landing: [
    'Avel · stop A',
    'Handcarts descend towards a ferry landing. A boy catches rolling apples and sets the bruised ones aside. The position of a bowl tells the crew what to do.',
    'A woman is still buttoning her coat when the crew waits for her. The boy rights the bowl only after she boards. Ryohashi later has a reason to remember how a small object can ask somebody to wait.',
    '04.105 04.106 04.107 13.084',
    'avel ferry r',
  ],
  row: [
    'Avel · stop B',
    'The shops face the water. A barber can arrange a second mirror to show the back of a customer’s neck. In this part of town the difference between seeing and feeling is deeply unsettling.',
    'A damp touch behind Ryohashi’s ear gives him a detail he can later turn into a joke with Yumi. The row survives their separation as a shared point of reference.',
    '04.121 04.124 13.081 13.082',
    'avel barber y r',
  ],
  courts: [
    'Avel · stop C',
    'Buildings stand in the river with baths at the lower level and three courts overhead. The sill gives an observer a way to look into the game.',
    'The players carry on while Ryohashi keeps his head below the sill. The scene on the court stays with him long enough to make it into his later account of Avel.',
    '04.130 04.131 12.069',
    'avel r',
  ],
  hotel: [
    'Avel · stop D',
    'Two beds, a telephone and a corridor give the guest plenty of ways to mark the passing days. A trolley carries the linen. The letter D on the key fills the gap in the sequence of stops.',
    'Yumi alternates between the beds during her first week and receives two trays. She can compare sheets against a light and reconstruct the route through town. Ryohashi reaches the hotel by following the trolley.',
    '04.159 04.160 04.161 10.032 10.080',
    'avel y woman r',
  ],
  platform: [
    'Avel · stop E',
    'The station has five green gates and a clock without hands. A view across the water puts the landing within sight. A trolley loaded with pillowcases passes through the gates.',
    'Paper emerges twice at the gate. Ryohashi follows the attendant and finds the missing letter on a key. The platform and the hotel are two parts of one route.',
    '04.141 04.143 04.144 04.155 04.159',
    'avel hotel woman r',
  ],
  office: [
    'Tokyo · former fare counter',
    'A low window separates visitors from the workbench. The slot that used to take money leaves room to reach a control from the public side.',
    'Suzumi has translators and a printer. Fuka sets up her soldering iron on the other side of the glass. The first person to reach the button is a child in blue rubber boots.',
    '14.045 14.060 14.064 14.064a',
    's h f jun',
  ],
  studio: [
    'Limbo · shopfront',
    'Paper laid against the light can be examined on the counter. Small objects on the sill are visible when a photograph of the shop is enlarged.',
    'Ryohashi goes back for a photograph. Later he sees a customer bring in a birthday card. The shop provides an everyday use for the same careful attention he has been giving to evidence.',
    '14.015 14.092 14.106',
    'r a',
  ],
  county: [
    'California · childhood neighbourhood',
    'The geography of the street survives in roof tiles, garage doors and a park within range of somebody else’s wireless network. In Limbo, buildings from two countries occupy the same plot.',
    'The childhood street is easier to identify from above and in photographs than it is to navigate on foot. Circuits of its reconstruction make a counter move. Repeating the distance in a garden has no effect.',
    '01.083 01.108 04.061 08.008 08.020',
    'r y park double world',
  ],
  carmel: [
    'California · Pacific coast',
    'Wind bends the trees above the beach. In the crêpe shop a person across the room can signal to someone at the counter. The two children try to place the town at the mouth of a river.',
    'The model runs out of space. The children each keep a detail belonging to the other. Years later Ryohashi sees a girl waving across the crowded shop.',
    '03.001 03.002 08.053',
    'y r coast avel',
  ],
  avel: [
    'A town devised by two children',
    'A river, a ferry and a compact succession of stops connect the landing to a hotel and an elevated station. Baskets wait in line for their owners. A return address on a crate identifies the town.',
    'Its makers cut a sightline between the roofs with a pencil sharpener blade. Carmel will not fit inside the box. In the larger town, Yumi works out the letters on paper while Ryohashi follows the route on foot.',
    '04.105 04.130 04.159 08.050 08.053 10.080',
    'landing row courts hotel platform y r',
  ],
  cooling: [
    'Tokyo · former hospital grounds',
    'Water carried north to cool beds returns warm enough to fog the canal. The cooling system uses a site that once treated patients in person.',
    'As more residents enter Limbo, the hospital gives way to cooling towers. The vans are still in circulation. High fares give people a reason to put groceries and even a child on empty beds.',
    '05.058 05.059',
    'tokyo canal world',
  ],
  bridge: [
    'Tokyo · between the towers',
    'The covered market connects the two companies at a height where customers queue under lanterns. Below, a damaged road forces a service machine to go the long way round.',
    'The distinction reappears during the commute. Policy advisers can take the upper crossing. Kitchen staff use the towpath and arrive with cement dust on their wheels.',
    '05.069 05.144 05.150',
    'tokyo canal limb q advisers',
  ],
}
export function expandStory(rows, article) {
  const ids = new Set(rows.map(a => a.id))
  const legacy =
    readings.every((_, i) => ids.has('beat' + i)) &&
    !rows.some(a => a.type === 'Plot point' && Object.hasOwn(a.fields, 'Scene'))
  const expanded = rows.map(a => {
    let fields,
      refs = [],
      links = []
    if (a.type === 'Plot point' && /^beat\d+$/.test(a.id) && !Object.hasOwn(a.fields, 'Scene')) {
      const read = readings[Number(a.id.slice(4))]
      if (read) fields = { Scene: read[0], Question: read[1] }
    }
    if (
      Object.hasOwn(world, a.id) &&
      ['Object', 'Location', 'Article'].includes(a.type) &&
      !Object.hasOwn(a.fields, 'Description')
    ) {
      const [place, description, history, keys, related] = world[a.id]
      fields = { Setting: place, Description: description, History: history }
      refs = keys.split(' ')
      links = related.split(' ')
    }
    return fields
      ? {
          ...a,
          fields: { ...fields, ...a.fields },
          sources: [...new Set([...a.sources, ...refs])],
          links: [...new Set([...a.links, ...links.filter(x => ids.has(x))])],
        }
      : a
  })
  if (legacy)
    for (const [
      id,
      order,
      when,
      keys,
      title,
      body,
      Scene,
      Consequence,
      Question,
      linked,
      Thread,
    ] of side) {
      if (ids.has(id)) continue
      const sources = keys.split(' ')
      expanded.push({
        ...article('Plot point'),
        id,
        order,
        when,
        sources,
        from: sources[0].slice(0, 2),
        title,
        body,
        status: 'Canon',
        links: linked.split(' ').filter(x => ids.has(x)),
        fields: { Scene, Consequence, Question, Thread },
      })
    }
  return expanded
}
