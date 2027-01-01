export function testChats() {
  const now = Date.now()
  const names = [
    'Mira Ellis',
    'Aaron Chen',
    'Nina Patel',
    'Cat café',
    'Yuki Ito',
    'Theo Brooks',
    'Alpine Club',
    'Leo Martin',
  ]
  const people = names.map((name, i) => ({ name, id: 'demo' + i, photo: i }))
  const conversations = [
    [
      'Kamakura Club',
      [0, 1, 4],
      [
        [0, 'What time is everyone getting in?'],
        [1, 'Around four for me.'],
        [4, 'Let’s meet by the station.'],
        [0, 'I found the exact crossing from the film!'],
        [0, 'Photo', { scene: true, reactions: [{ key: '❤️', people: [people[1], people[4]] }] }],
        [-1, 'This light is unreal. What time was this?'],
        [1, 'Just before sunset, around 5.', { replyId: 's0-5' }],
        [4, 'I’ll bring my camera 📷', { reactions: [{ key: '🙌', people: [people[0]] }] }],
        [-1, 'Let’s take the coastal train there.'],
        [0, 'Meet you at the station at 4:30?'],
      ],
    ],
    [
      names[2],
      [2],
      [
        [2, 'Here’s the spot I was telling you about'],
        [
          2,
          'https://www.japan.travel/en/',
          {
            card: {
              title: 'Japan National Tourism Organization',
              host: 'www.japan.travel',
              href: 'https://www.japan.travel/en/',
              description: 'Travel ideas and places to explore in Japan.',
            },
          },
        ],
        [2, 'Think we can fit this in on Sunday?'],
      ],
    ],
    [
      names[1],
      [1],
      [
        [1, 'I found the original prints in a drawer.'],
        [1, 'Want me to bring them to the studio?'],
      ],
    ],
    [
      names[0],
      [0],
      [
        [0, 'Should we meet at the station?'],
        [-1, 'Yes, by the main entrance at 6.'],
        [0, 'Perfect. See you then!'],
      ],
    ],
    [names[6], [6], [[5, 'The trail is open again 🏔️']]],
    [
      names[4],
      [4],
      [
        [4, 'I booked a table outside.'],
        [-1, 'See you on Saturday.'],
      ],
    ],
    [names[5], [5], [[5, 'Did you get the scans back?']]],
    [names[3], [3], [[2, 'He fell asleep on the menu 😭']]],
    [names[7], [7], [[7, 'Saturday works for me!']]],
    [
      '#photo-walks',
      [5, 0, 1],
      [
        [5, 'I uploaded the scans from Saturday.'],
        [0, 'Love the one by the station.'],
        [-1, 'Is everyone free for another walk on Sunday?', { delivery: 'Sent to Discord' }],
        [1, 'Count me in 📷', { replyId: 's9-2' }],
      ],
    ],
    [names[7], [7], [[7, 'Just added you to the server!']]],
  ]
  return conversations.map(([name, ids, entries], i) => {
    const rows = entries.map(([who, text, extra], j) => ({
      id: 's' + i + '-' + j,
      mine: who < 0,
      text,
      sender: people[who]?.name || 'You',
      senderId: people[who]?.id || 'self',
      photo: people[who]?.photo,
      ts:
        now - ([1, 9, 24, 57, 79, 186, 1470, 1800, 3000, 36, 290][i] + (entries.length - 1 - j) * 2) * 60000,
      reactions: [],
      replies: [],
      ...extra,
    }))
    rows.forEach((row) => rows.find((other) => other.id === row.replyId)?.replies.push(row.id))
    const count = [0, 2, 1, 0, 8, 0, 0, 3, 0, 1, 0][i]
    return {
      name,
      id: 'sample' + i,
      server: i === 9 ? 'Film Club' : undefined,
      network: i >= 9 ? 'Discord' : [1, 4, 5, 8].includes(i) ? 'WhatsApp' : 'Instagram',
      photo: ids.length === 1 ? ids[0] : undefined,
      members: ids.map((x) => people[x]),
      secure: true,
      count,
      unread: count > 0,
      rows,
      start: Math.max(0, rows.length - 7),
    }
  })
}
