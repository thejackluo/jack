export const chapterName = id => (Number(id) ? 'Chapter ' + Number(id) : 'Prologue')
export function lineName(key) {
  const m = /^(\d+)\.(\d+)([a-z]*)$/.exec(key)
  return m
    ? chapterName(m[1]) + ', ' + (m[2].length === 5 ? 'draft ' : '') + 'line ' + Number(m[2]) + m[3]
    : key
}
export function readLine(input) {
  const m = /^(?:chapter\s+(\d+)|prologue),?\s+(draft\s+)?line\s+(\d+)([a-z]*)$/i.exec(input.trim())
  return m
    ? String(+(m[1] || 0)).padStart(2, '0') +
        '.' +
        m[3].padStart(m[2] ? 5 : 3, '0') +
        m[4].toLowerCase()
    : input.trim()
}
export const wordCount = str => str.split(/\s+/).filter(w => w && w !== '*').length
export const thread = b => (b.fields.Thread ?? b.tags[0])?.trim() || 'Other events'
export const guidingQuestions = {
  agency: 'Who actually gets to choose?',
  access: 'Who can get through the door?',
  care: 'What does someone owe after the emergency ends?',
  consent: 'Can a person change an answer?',
  evidence: 'Who controls the record?',
  memory: 'What survives when recognition fails?',
  authority: 'Whose instructions take precedence?',
  waiting: 'Who can afford to wait?',
}
export function sceneIndex(index) {
  const scenes = [],
    locations = new Map()
  for (const c of index.book) {
    let group = []
    const flush = () => {
      const sub = {
        chapter: c.id,
        number: group.length + 1,
        ps: [],
        beats: [],
        notes: [],
        mentions: new Map(),
        words: 0,
      }
      group.push(sub)
      scenes.push(sub)
      return sub
    }
    let scene = flush()
    for (const p of index.sections.get(c.id)) {
      if (p.text === '* * *') scene = flush()
      else {
        scene.ps.push(p)
        scene.words += wordCount(p.text)
      }
      locations.set(p.key, scene)
    }
    for (const a of index.rows) {
      if (a.type === 'Scene note' && a.from === c.id) {
        const n = Number(a.fields['Scene number'])
        if (group[n - 1]) group[n - 1].notes.push(a)
      }
      for (const p of index.hits.get(a.id).get(c.id) || []) {
        const at = locations.get(p.key)
        if (at) {
          const hits = at.mentions.get(a.id) || []
          hits.push(p)
          at.mentions.set(a.id, hits)
        }
      }
    }
    for (const b of index.beats.filter(b => b.from === c.id)) {
      const at = b.sources.map(k => locations.get(k)).find(s => s?.chapter === c.id)
      if (at) at.beats.push(b)
    }
  }
  return scenes
}
export function chaptersOf(scenes, book) {
  return book.map(c => {
    const group = scenes.filter(s => s.chapter === c.id)
    const mentions = new Map()
    for (const s of group)
      for (const [id, hits] of s.mentions) mentions.set(id, [...(mentions.get(id) || []), ...hits])
    return { chapter: c.id, ps: group.flatMap(s => s.ps), words: wordCount(c.body), mentions }
  })
}
export function normalizeCitations(text) {
  return String(text).replace(/\b\d{2,3}\.\d{3,5}[a-z]*\b/g, lineName)
}

// Scene sketches are keyed by evidence so inserting a scene cannot shift every synopsis.
const sketches = {
  '00.033': [
    'The window',
    'The narrator remembers his childhood theory of how quickly he would notice a world without other people.',
  ],
  '01.021': [
    'Breakfast by instinct',
    'At the stove Ryohashi discovers that he can finish a familiar task even as the questions about his own life become difficult to sit with.',
  ],
  '01.045': [
    'Eight hundred and eleven strangers',
    'The computer offers Ryohashi hundreds of ways to reach someone. He tries to establish which names once mattered to him.',
  ],
  '01.068': [
    'Following the tracks',
    'A trail leads from the open door to Kare Park. Two different houses occupy one lot further along his route.',
  ],
  '01.115': [
    'A table for two',
    'A candle and a collection of photographs invite Ryohashi to put himself back into other people’s lives. He waits for a touch he cannot see coming.',
  ],
  '02.044': [
    'The way to school',
    'The pair circle the same patch of ground. Small habits come back to Ryohashi among the classrooms, down to how he would reach a lunch box.',
  ],
  '02.108': [
    'On the fifth try',
    'The two visitors try to coordinate a press. By the time the girl tells him how much she enjoyed herself, Ryohashi has missed a clue at his feet.',
  ],
  '02.154': [
    'A note in return',
    'Ryohashi waits for his shirt to dry. On the way home he tests the delay between his own note and the sound a boy sends back.',
  ],
  '03.001': [
    'Mint chocolate',
    'A girl waves across a crowded crêpe shop in Carmel. The encounter ends abruptly with Ryohashi on a swing.',
  ],
  '03.024': [
    'A vanishing street',
    'Ryohashi tries to recover the view he had yesterday. Even the word for a shop slips away before the Pacific comes through a doorway.',
  ],
  '03.113': [
    'Out of reach',
    'The girl puts distance between them and rubs her wrist. For a while Ryohashi follows her instructions exactly.',
  ],
  '03.135': [
    'The fall',
    'A digging dog wakes Ryohashi. The girl’s hold on his shirt is the last thing keeping them together before they fall.',
  ],
  '04.001': [
    'A sentence he can keep',
    'Ryohashi tries to write down what happened. He adds a short sentence that names his own part in the injury.',
  ],
  '04.014': [
    'A repaired hinge',
    'The glasses are back in their recess. Ryohashi confronts a different obstacle at the computer, where the questions meant to identify the owner presume a memory.',
  ],
  '04.038': [
    'Preparing a test',
    'Ryohashi collects what he will need for an excursion. Even a running tap gives him something he can check.',
  ],
  '04.130': [
    'Five gates and two tickets',
    'Ryohashi follows the route from the courts to the roof. A trolley passes the gates and leaves him puzzling over what the machine counts.',
  ],
  '04.159': [
    'The missing letter',
    'The tag supplies the D in the route. At the Day Hotel, a trolley and a row of doors give Ryohashi a new set of clues.',
  ],
  '05.018': [
    'Six in the morning',
    'A widow explains why a machine still calls every morning. Hiroto makes arrangements with the porter and catches up on the messages Suzumi has left him.',
  ],
  '07.001': [
    'The back door',
    'Ryohashi takes the girl’s advice, squeezes through a window and turns to the problem of finding the right woman among 116 biographies.',
  ],
  '07.014': [
    'The cassette looks back',
    'An investigation of the job history leads to an unexpected listener. Two eyes appear in the cassette window.',
  ],
  '07.078': [
    'An account for S01',
    'Ryohashi tries saying aloud what he did to the girl. He describes her attempt to escape and waits at the other end of the room.',
  ],
  '08.001': [
    'One ordinary breath',
    'An instant of familiar light and the impulse to reach into a cupboard bring on the narrator’s first remembered tears in Limbo.',
  ],
  '08.008': [
    'The photograph from above',
    'From the air the street becomes recognisable. A photograph of the playground lets the narrator test the difference between two versions of the same view.',
  ],
  '08.127': [
    'Still owing',
    'Back in the dirt beside the cassette, Ryohashi has a new question about Kakkeda and a small financial obligation he can finally name.',
  ],
  '09.001': [
    'Two receipts',
    'A duplicate and a subtitled film offer two records of the same period. Suzumi takes responsibility for the words the audience saw and starts the film.',
  ],
  '09.067': [
    'Below the total',
    'Hiroto notices a detail in the light of the monitor. S02 advances the paper far enough to reveal a second trace in pale red ink.',
  ],
  '09.111': [
    'Reading a muted film',
    'Suzumi draws on an old exercise in translation to read what the recording leaves out. A cancellation interrupts the viewing.',
  ],
  10.001: [
    'Weather in the room',
    'Yumi learns to forecast small changes in the room. Her mother’s way of teaching English offers a model for leaving a message.',
  ],
  10.028: [
    'An experiment with breakfast',
    'Two beds produce two breakfast trays. Yumi follows the trolley and experiments with what she can risk losing.',
  ],
  10.044: [
    'Through wired glass',
    'Yumi climbs onto the rim of the bath to see beyond her room. A voice reaches her before she finds herself surrounded by cold water.',
  ],
  10.072: [
    'The route on paper',
    'Yumi compares two sheets against a light. The route and a recovered piece of paper offer a way to test where things go.',
  ],
  10.099: [
    'Caught halfway',
    'A paperback, an awkward climb and a conversation about missing things interrupt the plan Yumi has been working on.',
  ],
  '10.110': [
    'Two versions on the beach',
    'Yumi walks past a family and spots someone on the lifeguard tower. Over his shoulder she sees herself on the stairs.',
  ],
  10.153: [
    'The other side of the beach',
    'Ryohashi looks back at an intact tower and a dry girl. His account and Yumi’s can no longer be reconciled by comparing the scenery alone.',
  ],
  '11.030': [
    'At counter height',
    'Fuka investigates the sound upstairs. A glass turns over and the order button moves while she watches. She gives the other person time.',
  ],
  12.001: [
    'Through the cottage',
    'Ryohashi and S01 go back through the door. A question about a knife tests how faithfully ordinary objects stay where they were left.',
  ],
  12.014: [
    'A morning of searches',
    'The pair make a list, revisit the searches that misled them before and use up the morning.',
  ],
  12.021: [
    'A game goes quiet',
    'The silence after the game closes prompts a longer investigation. Ryohashi discovers how much time it takes to enter even one of the files.',
  ],
  12.161: [
    'California time',
    'Ryohashi tries to fit his own life into the hours on the clock. The calculation brings back the winter he applied to Waseda.',
  ],
  13.015: [
    'A key for the second player',
    'Getting Yumi back to the beach is the easy part. The next step requires S01 to operate a key.',
  ],
  '13.030': [
    'Pages coming apart',
    'A change in the room lets Yumi work the pages loose. She recovers part of the map and calls the restaurant.',
  ],
  '13.050': [
    'A six-dollar identification',
    'Last orders are being taken. Yumi identifies the person she wants by a debt small enough to belong to just the two of them.',
  ],
  14.063: [
    'The old fare window',
    'Fuka fits out the room with a soldering iron and drawers. A little girl in blue boots tries the button from the public side.',
  ],
  14.075: [
    'The first month',
    'A late Tuesday opening and a change to the slot show how visitors are using the room. An envelope arrives at the end of the month.',
  ],
  14.092: [
    'A birthday card',
    'Ryohashi watches a customer bring a birthday card into the copy shop. A small piece of paid work brings him back to his own front door.',
  ],
}
export function scenePreview(scene) {
  const note = scene.notes[0],
    beat = scene.beats[0],
    entry = sketches[scene.ps[0]?.key]
  return {
    title: note?.title || beat?.title || entry?.[0] || 'Scene ' + scene.number,
    body: note?.body || beat?.body || entry?.[1] || scene.ps[0]?.text.slice(0, 200) || '',
  }
}
