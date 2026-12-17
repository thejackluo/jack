export function surface(w, h, paint) {
  const can = document.createElement('canvas')
  can.width = w
  can.height = h
  const c = can.getContext('2d')
  paint(c, w, h)
  return can
}
export function lines(c, str, max) {
  const a = []
  let line = ''
  for (let word of str.split(' ')) {
    if (line && c.measureText(line + ' ' + word).width > max) {
      a.push(line)
      line = ''
    }
    line += (line ? ' ' : '') + word
  }
  if (line) a.push(line)
  return a
}
export function envelope(item, i) {
  const palette = [
      '#b44525',
      '#323e4f',
      '#276657',
      '#a47033',
      '#583a37',
      '#344884',
      '#8a4433',
      '#275969',
    ],
    paper = ['#f9f1df', '#e0e7ec', '#efe6d9', '#edddbf', '#d6dfd1', '#f5ecd9', '#e2e4eb', '#f1e8d8']
  return surface(768, 510, (c, w, h) => {
    c.fillStyle = paper[i % 8]
    c.fillRect(0, 0, w, h)
    const wash = c.createLinearGradient(0, 0, w / 3, h)
    wash.addColorStop(0, '#fff4')
    wash.addColorStop(1, '#b38a5d11')
    c.fillStyle = wash
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#79623c2f'
    c.lineWidth = 3
    c.strokeRect(2, 2, w - 4, h - 4)
    c.save()
    c.translate(563, 32)
    c.rotate(0.04)
    c.fillStyle = '#fffdf3'
    c.fillRect(0, 0, 159, 178)
    for (let j = 0; j < 15; j++)
      for (let k = 0; k < 4; k++) {
        c.beginPath()
        c.arc(
          k < 2 ? (k ? 0 : 159) : 6 + 10.5 * j,
          k < 2 ? 7 + j * 11.75 : k === 2 ? 0 : 178,
          3.4,
          0,
          7
        )
        c.fillStyle = paper[i % 8]
        c.fill()
      }
    c.fillStyle = palette[i % 8]
    c.fillRect(10, 10, 139, 158)
    c.fillStyle = '#fcddae'
    c.beginPath()
    c.arc(100, 51, 25, 0, 7)
    c.fill()
    for (let j = 0; j < 4; j++) {
      c.beginPath()
      c.moveTo(14, 124)
      for (let x = 0; x < 131; x += 2) {
        c.lineTo(
          14 + x,
          75 +
            Math.cos((x + j * 17 + i * 14) * 0.048) * 18 +
            Math.sin((x + j * 5) * 0.13) * 3 +
            j * 14
        )
      }
      c.lineTo(144, 134)
      c.lineTo(14, 134)
      c.fillStyle = ['#f6e6c8', '#bab9a5', '#939781', '#494c43'][j]
      c.fill()
    }
    c.font = 'bold 19px Arial'
    c.fillStyle = '#fff8e4'
    c.fillText('POST', 17, 158)
    c.fillText(String(21 + i), 118, 158)
    c.restore()
    c.strokeStyle = '#36332d95'
    c.lineWidth = 2
    c.beginPath()
    c.arc(516, 119, 62, 0, 7)
    c.stroke()
    c.beginPath()
    c.arc(516, 119, 53, 0, 7)
    c.stroke()
    c.save()
    c.translate(516, 119)
    c.rotate(-0.28)
    c.textAlign = 'center'
    c.fillStyle = '#3e3b36'
    c.font = '16px Arial'
    c.fillText('ATLANTA', 0, -14)
    c.font = 'bold 21px Georgia'
    c.fillText(item.date?.slice(-4) || 'PG', 0, 16)
    for (let j = 0; j < 4; j++) {
      c.beginPath()
      for (let x = 48; x < 179; x++) {
        c.lineTo(x, Math.sin((x - 50) / 14) * 9 + j * 13 - 21)
      }
      c.stroke()
    }
    c.restore()
    c.textAlign = 'left'
    c.fillStyle = palette[i % 8]
    c.font = 'italic 32px News,Georgia,serif'
    c.fillText(item.author, 50, 71)
    c.font = 'italic 500 56px News,Georgia,serif'
    let rows = lines(c, item.title, 660)
    rows.forEach((l, k) => c.fillText(l, 51, 313 - (rows.length - 1) * 21 + k * 57, 662))
    c.strokeStyle = palette[i % 8] + '55'
    c.lineWidth = 1.4
    c.beginPath()
    c.moveTo(51, 419)
    c.lineTo(710, 419)
    c.stroke()
    c.font = '22px DM,Arial'
    c.fillText(item.date || 'Essay collection', 52, 462)
  })
}
export function jacket(item) {
  return surface(384, 570, (c, w, h) => {
    let id = +item.id.slice(1),
      color = id === 58 ? '#264144' : id === 65 ? '#8d372e' : '#18202a'
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#fff8e4'
    c.font = '500 48px News, Georgia'
    let rows = lines(c, item.title, w - 60)
    rows.forEach((l, k) => c.fillText(l, 30, 77 + 49 * k))
    c.strokeStyle = '#e7c797'
    c.lineWidth = 2
    for (let n = 0; n < 17; n++) {
      c.beginPath()
      c.ellipse(192, 343, 104, 54, n * 0.185, 0, 7)
      c.stroke()
    }
    c.font = '23px DM,Arial'
    c.fillText(item.author || 'Philosophy', 30, 520)
  })
}
export function processArt(items) {
  let i = 0
  for (let o of items) {
    if (o.type === 'letters') o.art = envelope(o, i++).toDataURL('image/webp', 0.92)
    else if (!o.art) o.art = jacket(o).toDataURL('image/webp', 0.91)
  }
}
