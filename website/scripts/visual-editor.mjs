import { Schema, DOMSerializer } from 'prosemirror-model'
import { schema as basic } from 'prosemirror-schema-basic'
import {
  bulletList,
  listItem,
  wrapInList,
  splitListItem,
  liftListItem,
} from 'prosemirror-schema-list'
import { EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { keymap } from 'prosemirror-keymap'
import { baseKeymap, toggleMark, setBlockType, wrapIn, lift } from 'prosemirror-commands'
import { undo, redo, history } from 'prosemirror-history'

// Only these nodes can round-trip. No imported HTML, remote embeds, CSS or URL attributes.
const nodes = basic.spec.nodes,
  marks = basic.spec.marks
const schema = new Schema({
  nodes: {
    doc: nodes.get('doc'),
    paragraph: nodes.get('paragraph'),
    text: nodes.get('text'),
    hard_break: nodes.get('hard_break'),
    blockquote: nodes.get('blockquote'),
    subhead: {
      content: 'inline*',
      group: 'block',
      parseDOM: [{ tag: 'h3' }],
      toDOM: () => ['h3', 0],
    },
    bullet_list: { ...bulletList, content: 'list_item+', group: 'block' },
    list_item: { ...listItem, content: 'paragraph block*' },
  },
  marks: {
    strong: marks.get('strong'),
    em: marks.get('em'),
    entry: {
      attrs: {
        id: {
          validate: id => {
            if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,72}$/.test(id))
              throw Error('Invalid article link')
          },
        },
      },
      inclusive: false,
      toDOM: m => ['a', { 'data-entry': m.attrs.id, href: '#codex' }, 0],
    },
  },
})
const { paragraph, hard_break, subhead, blockquote, bullet_list, list_item } = schema.nodes
const { strong, em, entry } = schema.marks
const serializer = DOMSerializer.fromSchema(schema)
const plain = doc => doc.textBetween(0, doc.content.size, '\n\n', '\n')
function recover(text, data) {
  if (!data || typeof data !== 'string') return null
  try {
    const doc = schema.nodeFromJSON(JSON.parse(data))
    doc.check()
    return doc.type === schema.topNodeType && plain(doc) === text ? doc : null
  } catch {
    return null
  }
}
function fromText(text) {
  return schema.node(
    'doc',
    null,
    text.split('\n\n').map(section =>
      paragraph.create(
        null,
        section
          .split('\n')
          .flatMap((line, i) => [
            ...(i ? [hard_break.create()] : []),
            ...(line ? [schema.text(line)] : []),
          ])
      )
    )
  )
}
export function formattedHTML(text, data) {
  const doc = recover(text, data)
  if (!doc) return null
  const div = document.createElement('div')
  div.append(serializer.serializeFragment(doc.content))
  return div.innerHTML
}
const at = (s, type) => {
  const { $from } = s.selection
  for (let d = $from.depth; d > 0; d--) if ($from.node(d).type === type) return true
  return false
}
const marked = (s, m) =>
  s.selection.empty
    ? !!m.isInSet(s.storedMarks || s.selection.$from.marks())
    : s.doc.rangeHasMark(s.selection.from, s.selection.to, m)
const commands = {
  bold: toggleMark(strong),
  italic: toggleMark(em),
  undo,
  redo,
  heading: (s, d) => setBlockType(at(s, subhead) ? paragraph : subhead)(s, d),
  quote: (s, d) => (at(s, blockquote) ? lift(s, d) : wrapIn(blockquote)(s, d)),
  list: (s, d) =>
    at(s, bullet_list) ? liftListItem(list_item)(s, d) : wrapInList(bullet_list)(s, d),
}
const actions = [
  ['undo', 'Undo', '↶'],
  ['redo', 'Redo', '↷'],
  ['bold', 'Bold', 'B'],
  ['italic', 'Italic', 'I'],
  ['heading', 'Subheading', 'Heading'],
  ['list', 'Bullet list', 'List'],
  ['quote', 'Block quote', 'Quote'],
  ['link', 'Link to article', 'Link'],
]
function linkDialog(container, view, articles) {
  const dialog = document.createElement('dialog')
  dialog.className = 'linkChooser'
  dialog.setAttribute('aria-label', 'Link to article')
  dialog.innerHTML =
    '<div class="between"><strong>Link to article</strong><button type="button" class="bare">Close</button></div><input type="search" aria-label="Find an article" placeholder="Search articles"><div class="linkOptions"></div>'
  container.append(dialog)
  const search = dialog.querySelector('input'),
    list = dialog.querySelector('.linkOptions')
  const { state } = view,
    { from, to, empty } = state.selection
  const active = entry.isInSet(state.selection.$from.marks())
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclose = () => {
    dialog.remove()
    if (!view.isDestroyed) view.focus()
  }
  const choose = a => {
    let tr = state.tr
    if (empty && active) {
      const { $from } = state.selection
      let left = from,
        right = from
      while (left > $from.start() && state.doc.rangeHasMark(left - 1, left, entry)) left--
      while (right < $from.end() && state.doc.rangeHasMark(right, right + 1, entry)) right++
      tr.removeMark(left, right, entry)
      if (a) tr.addMark(left, right, entry.create({ id: a.id }))
    } else if (empty && a) {
      tr.replaceSelectionWith(schema.text(a.title, [entry.create({ id: a.id })]), false)
    } else {
      tr.removeMark(from, to, entry)
      if (a) tr.addMark(from, to, entry.create({ id: a.id }))
    }
    view.dispatch(tr)
    dialog.close()
  }
  const option = (label, a) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'bare'
    b.textContent = label
    b.onclick = () => choose(a)
    list.append(b)
  }
  const show = () => {
    list.replaceChildren()
    if (active || marked(state, entry)) option('Remove link', null)
    for (const a of articles.filter(a =>
      [a.title, ...a.aliases].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())
    ))
      option(a.title + ' · ' + a.type, a)
    if (!list.children.length) list.textContent = 'No matching articles.'
  }
  search.oninput = show
  search.onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault()
      list.querySelector('button')?.click()
    }
  }
  show()
  dialog.showModal()
  search.focus()
}
export function visualEditor(container, { values, articles, change, warn }) {
  const bar = container.querySelector('.formatBar')
  const views = []
  let current
  function refresh(view) {
    current = view
    const s = view.state
    const pressed = {
      bold: marked(s, strong),
      italic: marked(s, em),
      heading: at(s, subhead),
      list: at(s, bullet_list),
      quote: at(s, blockquote),
      link: marked(s, entry),
    }
    for (const el of bar.querySelectorAll('button')) {
      const k = el.dataset.format
      if (k in pressed) el.setAttribute('aria-pressed', !!pressed[k])
      else el.disabled = !commands[k](s)
    }
  }
  for (const [key, label, caption] of actions) {
    const el = document.createElement('button')
    el.type = 'button'
    el.dataset.format = key
    el.textContent = caption
    el.setAttribute('aria-label', label)
    el.title = label
    el.addEventListener('mousedown', e => e.preventDefault())
    el.onclick = () => {
      if (key === 'link') return linkDialog(container, current, articles)
      commands[key](current.state, current.dispatch)
      current.focus()
    }
    bar.append(el)
  }
  for (const mount of container.querySelectorAll('[data-document]')) {
    const k = mount.dataset.document
    const { text, rich } = values(k)
    const doc = recover(text, rich) || fromText(text)
    const openLinks = () => {
      linkDialog(container, view, articles)
      return true
    }
    const state = EditorState.create({
      doc,
      plugins: [
        history(),
        keymap({
          'Mod-z': undo,
          'Shift-Mod-z': redo,
          'Mod-y': redo,
          'Mod-b': commands.bold,
          'Mod-i': commands.italic,
          'Mod-k': openLinks,
          Enter: splitListItem(list_item),
          'Shift-Enter': (s, d) => {
            d(s.tr.replaceSelectionWith(hard_break.create()).scrollIntoView())
            return true
          },
        }),
        keymap(baseKeymap),
      ],
    })
    const view = new EditorView(mount, {
      state,
      attributes: {
        'aria-label': mount.dataset.label,
        role: 'textbox',
        'aria-multiline': 'true',
        spellcheck: 'true',
      },
      handleDOMEvents: {
        focus: () => {
          refresh(view)
          return false
        },
        click: (_, e) => {
          if (e.target.closest('a[data-entry]')) e.preventDefault()
          return false
        },
      },
      dispatchTransaction(tr) {
        const next = view.state.apply(tr)
        if (tr.docChanged) {
          const value = plain(next.doc)
          if (value.length > Math.max(text.length, k === 'body' ? 24000 : 12000)) {
            warn('That passage is too long. Split it into two sections.')
            return
          }
          const links = new Set()
          let styled = false
          next.doc.descendants(n => {
            if ((n.type !== paragraph && n.type !== hard_break && !n.isText) || n.marks.length)
              styled = true
            for (const m of n.marks) if (m.type === entry) links.add(m.attrs.id)
          })
          if (change(k, value, styled ? JSON.stringify(next.doc.toJSON()) : '', links) === false)
            return
        }
        view.updateState(next)
        refresh(view)
      },
    })
    views.push(view)
  }
  if (views.length) refresh(views[0])
  return () => {
    views.forEach(v => v.destroy())
    bar.replaceChildren()
  }
}
