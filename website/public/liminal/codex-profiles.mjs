// Article notes for the 4.2 cast. Keep the reader's discovery cards independent.
// Each quotation is resolved against the author's current text at display time.
const leads = {
  r: [
    'Ryohashi helped build Limbo. When he wakes up inside it, he can straighten his glasses, cook an egg and operate his computer. What he cannot do is put a single name to the 811 entries in his address book.',
    'Brown eyes, glasses with a much-abused hinge, a grey sweatshirt. Yumi recognises the way he holds the cuff between his teeth when he needs both hands.',
    'He likes an experiment with a result he can write down. He times the street in both directions and keeps six grains of sand as evidence of a beach. People are harder. He can spend an afternoon trying to work out who took a picture and miss the significance of his own knee in the frame.\n\nWhen the star beside an unnamed contact goes out, he switches it straight back on and apologises. He has forgotten the person. He still feels he owes them an apology.',
    'Yumi and Ryohashi built Avel together as children. In Limbo he frightens her by demanding an answer about a man she has yet to meet. Their later conversation turns on his willingness to tell her what he did.\n\nHiroto signed the extension while Ryohashi slept. Kakkeda helped turn their work into an institution. S01 is the witness who can tell Ryohashi what his actions looked like from the other side of a memory.',
    'A student project gives a customer time to change an order. Years later Ryohashi learns that an hour authorised on his behalf has lasted six years. His first question is whether he finished school.\n\nBack on the street he discovers what advances the counter. He takes the missing swing seat home and makes plans that will require an alarm clock.',
    'He cuts a recess of green felt for his glasses, then falls asleep on them.',
    '12.150',
    '01.001 01.002 01.045 01.050 01.053 01.093 01.134a 04.009 04.053 08.053 08.133 10.061 12.142 12.147 14.001 14.137a',
  ],
  y: [
    'Yumi Sato is the observer whose handwritten timings survive the original intake trial. In California she maps the stars with Ryohashi. In the Day Hotel she has to work out how to leave a record that another person can find.',
    'When she reaches Ryohashi she wears cuffed jeans and a shirt with a faded whale. In the hotel she dresses for an appointment in a blue cardigan. A younger likeness on the beach wears a wreath of flowers.',
    'Yumi has a particular gift for noticing the part of a picture that should be missing. A lifeguard tower looks convincing until she remembers the storm that took the steps. She trusts the remembered feel of a zip against her skin.\n\nShe is prepared to try something she thinks she dislikes. At the counter she helps herself to ginger, takes two mouthfuls and patiently picks it all out again.',
    'Ryohashi remembers the park differently. She wants to know whether he will hurt her again. Hiroto used to keep her on the phone long after her bus reached the terminus. Her mother’s pencilled arrows become a way of finding her bearings in the hotel.',
    'As a child she calculates how much sky a new flat might give her. At the trial she separates the first movement of a hand from contact with a switch. Later the system answers for her in precisely three seconds. She finally gets to test a different choice by ending the call herself.',
    'Ryohashi still owes her six dollars for the beach umbrella.',
    '13.172',
    '02.006 02.013 05.091b 08.046 08.118 10.003 10.019a 10.124 11.113 13.097 13.109 13.173',
  ],
  h: [
    'Hiroto organises the W9 resistance and knows his way around the machinery of Limbo. His search for Yumi takes him back to the restaurant where he helped make the demonstration film.',
    'On the advertising screen his unshaven reflection floats over a lake. By Saturday morning he reaches the porter in shirtsleeves with blood coming through the seat of his trousers.',
    'Hiroto’s first impulse in a crisis is to find someone who knows what to do. He keeps a mental order for bad-news calls. He can find the woman who handles impossible forms in East Twelve, yet forget to ask the name of the woman he is helping.\n\nIn the film he recognises a repeated clatter of chopsticks. His initial anger at the editor lasts until he remembers making the cut himself.',
    'Suzumi knows his number by heart. They share responsibility for the film and sign the disclosure together. Ryohashi once trusted him to wake him. His weekly visits to Ryohashi’s mother leave a question about what their friendship will mean after the rescue.',
    'He follows the search from West Nine to the restaurant, publishes an account under his own name and tells Ryohashi about the extension. The next morning a queue forms. He takes a boy named Jun out for something cold.',
    'His rule that everyone pay for their own tea cost the resistance West Four.',
    '14.166',
    '05.021 05.031a 05.042 05.077 09.082c 11.130 11.138 14.017 14.059',
  ],
  s: [
    'Suzumi translated the film that introduced Limbo to the public. Returning to the original material, she has to decide exactly what the evidence permits her to say.',
    'Her ponytail looks copper in the light from the rice cake shop. The blue dress she wears to meet clients gets stained with engine oil. By morning she has changed into tracksuit bottoms and a spotless white shirt.',
    'She can spend an evening debating the direction implied by a footstep. Her favourite review came from a girl whose sister recognised the way she ran. That precision costs her a useful accusation when she strikes a sentence about the kitchen staff’s intentions.',
    'She straightens Hiroto’s collar even when she is angry with him. Their shared history lets her correct his memory of who promised they could fix the film later. Yumi’s observer sheet gives her a record she can defend.',
    'Suzumi once hoped the grant would buy time for repairs. When the evidence resurfaces she redacts addresses, includes her name and insists on a receipt for the seized papers. By morning she has recruited interpreters and found a possible office.',
    'She asks for the desk by the window.',
    '14.049',
    '05.068 05.082 05.095 05.101 09.122 09.129 11.135 13.175 14.044',
  ],
  f: [
    'Fuka is a hardware specialist who once dried glasses at Gyudon no Sato. A repair can tell her where someone has been, which way they came and whether there is still a way to get a message through.',
    'Red streaks in her hair, round glasses and a single electric wheel make her easy to recognise in West Nine. The small black peach on her heel is easier to miss.',
    'She cares about being recognised for her work, but puts her mark where the next repairer will see it. She is willing to get down on the floor to solve a problem. When a child cannot see a bell ring and hold the switch at the same time, Fuka goes round the counter to press it for her.',
    'The old cook marked her height beside his children’s. Hiroto was one of her first viewers. She and S02 leave the restaurant together, with an awkward step and a stranger’s help between them and the street.',
    'A scrap of paper in a cleaning machine brings an answer. She traces the second socket, takes a call through the wrist of a recovery unit and keeps the printer roll when the equipment is seized. She later installs a doorbell at the ticket office.',
    'She was the fourth height mark behind the till.',
    '05.153',
    '05.035 05.151 06.092 06.110 11.011 14.035 14.064 14.064b',
  ],
  k: [
    'Kakkeda is Ryohashi’s co-founder. His father could spend a whole morning asking someone to shut a window. Kakkeda wants to give every family a room in which a request like that is easy to make.',
    'In the trial footage he wears a white shirt and kneels beside a man on a stool. At the hotel he takes the call in a charcoal suit, eating from a paper box.',
    'He notices a rocking table immediately and fixes it before anyone asks. The same impatience with discomfort makes him persuasive about a technology that predicts what people will want. When someone asks him to expose the programme, he wants an address for every resident who will need a bed on Monday.',
    'Ryohashi built the switch and Kakkeda found them a place at the student exhibition. William financed the work. Kakkeda tells Hiroto that he gave Yumi’s father her location despite her request to conceal it.',
    'At home he learns to read his father’s eyebrows. He measures the space between restaurant tables and eventually compares the cost of a physical lift with the price of another room in Limbo. He offers the people in the kitchen one more night on the line for the original records.',
    'Of seventeen favourite restaurants he found three where his father could turn a chair around.',
    '11.119',
    '09.014 09.058 09.092 11.017 11.074 11.082 11.105',
  ],
  w: [
    'William is the financier at the station hotel. He can price a block of flats more easily than he can decide how much of a family memory belongs to him.',
    'He wears dark rectangular glasses and a tailored charcoal suit. When the glasses come off, Kakkeda sees one blue eye screwed shut in concentration.',
    'He is quick to connect a calculation to an opportunity. As a student he bought a block of flats before receiving the mark for a paper on housing. Over dinner he lets a plate of fish sit under a napkin and reaches for someone else’s pancake.',
    'Kakkeda brings the figures for the shortfall. Their conversation turns to an aquarium trip and the possibility that William has paid to be remembered with affection.',
    'At the hotel he asks how many rooms are missing. The comparison between a lift repair and a virtual room gives way to a question that Kakkeda cannot answer with a figure.',
    'He gets brown sauce on the sleeve of the better suit.',
    '11.074',
    '11.051 11.053 11.059 11.070 11.073 11.086',
  ],
  a: [
    'S01 is a companion Ryohashi builds from a cassette recorder and parts he finds in his room. It learns from his old records and soon begins asking questions he cannot answer.',
    'Two pale blue eyes appear in the cassette window. The case is the yellowish colour of an old tooth, mounted on two wheels.',
    'S01 enjoys jumping off the desk into waiting hands. After several attempts Ryohashi suspects the machine has been giving him something useful to do. Its blunt reports of what it sees make it an unusually valuable witness.',
    'Ryohashi supplies a chassis and a past. S01 remembers enough to ask about Yumi, but when Ryohashi thinks they are carrying a bicycle together, S01 sees him carrying both ends alone.',
    'It learns how to jump, tries to reproduce a knock and follows Ryohashi out into the street. The two end up discussing the right sound for tomorrow’s alarm.',
    'The first time both wheels turn the same way it drives straight into the bin.',
    '07.070c',
    '07.032 07.048 07.070e 07.071 14.137c',
  ],
  b: [
    'S02 works the night shift at Gyudon no Sato. Its knowledge of kitchen procedure gives two people in the basement eleven minutes that a recovery unit cannot take away.',
    'A stained apron, black rubber wheels and a shallow dent over one eye. Hiroto remembers the steel shelf that made the dent.',
    'S02 answers a question about a company number by explaining that it still does the catering, then goes straight back to counting customers. It knows exactly how much time a serious account of the onions can buy.',
    'Hiroto recognises the dent. E06 has to listen while the service unit explains the difference between cancelling rice and leaving a restaurant. When the till is gone S02 asks to go with Fuka, even after hearing about the stairs.',
    'It accepts an order just before closing and keeps hold of the duplicate. After sixteen years at the counter it leaves the shop. At the new office it asks for a chair.',
    'It keeps ordering a case of peach soda for Fuka every spring.',
    '13.184',
    '05.184 06.010 06.014 06.018 11.006 11.010 11.041 13.179 14.065',
  ],
  e: [
    'E06 is the recovery unit sent to collect the original records. Its authority reaches the restaurant before it can get through the kitchen shutter.',
    'An articulated hand fits beneath the shutter. There is an eye at its end and a connection on the wrist.',
    'It works from posted hours, cancellations and the exact state of an order. A waiter who knows the same rules is a considerable obstacle.',
    'S02 places a wheel on the outstretched hand. Fuka uses the wrist connection to take a call. Suzumi insists that E06 account for every paper it takes.',
    'E06 challenges the status of the kitchen twice. When service ends, it collects the drive, terminal, switches and forms. A roll of paper leaves separately with Fuka.',
    'The request for an inventory adds nine minutes to the collection.',
    '11.007',
    '06.023 11.002 11.004 11.011 11.014',
  ],
}
const supporting = {
  boy: [
    'Keeper of the guest network',
    'He charges the children of the park in fruit snacks. His mother discovers his stock under a heating vent.',
    '08.026 08.029',
  ],
  jun: [
    'Visitor at the ticket office',
    'He comes along for his sister. Hiroto mistakes him for an applicant and eventually invites him out for a drink. Jun has firm opinions about baseball.',
    '14.044 14.053 14.060',
  ],
  father: [
    'Participant in the trial',
    'A lifted eyebrow can mean that the window needs closing. He and Kakkeda watch detective programmes together, though he sometimes finishes one without his son.',
    '09.052 09.058 09.096',
  ],
  ymum: [
    'Yumi’s language teacher at home',
    'She translates a word once, then draws arrows back to it. Yumi recognises the loop of a mistaken arrow long after her mother has died.',
    '10.003 10.178 13.043b',
  ],
  ydad: [
    'Parent who authorises admission',
    'He likes a print of every photograph of Yumi. Kakkeda tells the others that her father authorised the admission at Central.',
    '11.100 11.105 13.119',
  ],
  rmum: [
    'Hiroto’s Sunday host',
    'Ryohashi remembers her bringing persimmons home when he applied to Waseda. In California she asks what will happen to the weekly visits afterwards.',
    '12.163 14.144 14.167',
  ],
  cook: [
    'Night cook at Gyudon no Sato',
    'He adds Fuka to the height marks behind the till and asks for help teaching the new unit to sweep beneath the booths.',
    '06.074 06.092 06.095',
  ],
  woman: [
    'Attendant at the Day Hotel',
    'Her trolley has an unmistakable wheel. Two guests appear to generate two trays, even when Yumi occupies the beds in turn.',
    '04.141 10.032 10.036',
  ],
  porter: [
    'Caretaker on the corner',
    'He finds a socket for the home help and sets aside coins for the lift. Hiroto returns to his post just before six.',
    '05.022 05.031a 14.017 14.034',
  ],
  pair: [
    'Subject of a photograph',
    'The woman kneels in a garden in Alaska. Her place in the row of prints gives Ryohashi a point of comparison when he studies the photograph of the running girl.',
    '04.069 04.075',
  ],
  barber: [
    'Barber on the quay',
    'He tilts a second mirror to show Ryohashi his neck. Their rather alarming encounter becomes a joke that Ryohashi shares with Yumi.',
    '04.121 04.122 13.081 13.082',
  ],
}
export function withProfiles(rows) {
  return rows.map(a => {
    if (a.type !== 'Character' || Object.hasOwn(a.fields, 'Profile')) return a
    const main = Object.hasOwn(leads, a.id) ? leads[a.id] : null
    const other = Object.hasOwn(supporting, a.id) ? supporting[a.id] : null
    if (!main && !other) return a
    const fields = main
      ? {
          Profile: main[0],
          Appearance: main[1],
          Personality: main[2],
          Relationships: main[3],
          History: main[4],
          Trivia: main[5],
          'Quotation ID': main[6],
        }
      : { Role: other[0], Profile: other[1] }
    const refs = main ? [main[6], ...main[7].split(' ')] : other[2].split(' ')
    return {
      ...a,
      fields: { ...fields, ...a.fields },
      sources: [...new Set([...a.sources, ...refs])].sort(),
    }
  })
}
export const portraits = {
  r: ['r0', 'r1', 'r2', 'rs0'],
  y: ['t0', 't1', 't2', 'y0'],
  h: ['h0', 'h1', 'h2', 'hs0'],
  s: ['s0', 's1', 's2', 'ss0'],
  k: ['k0', 'k1', 'k2', 'ks0'],
  w: ['w0', 'w1', 'w2', 'ws0'],
  f: ['f0', 'f1', 'f2', 'fs0'],
}
