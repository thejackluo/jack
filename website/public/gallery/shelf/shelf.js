import * as T from './lib/three.module.min.js'
import { RoundedBoxGeometry } from './lib/rounded.js'
import { surface, lines } from './art.js'

const pi = Math.PI,
  tau = pi * 2,
  clamp = T.MathUtils.clamp
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const touch = matchMedia('(hover:none)').matches
const portrait = matchMedia(
  '(max-width:740px) and (orientation:portrait),(max-width:650px) and (min-height:560px)'
)
const colors = {
  72: '#f1ede0',
  73: '#f3ecda',
  74: '#373f63',
  75: '#eedec3',
  76: '#69a9d7',
  77: '#333337',
  78: '#dfddda',
  80: '#142c42',
  81: '#182341',
  84: '#f5e5d8',
  85: '#aa5828',
  89: '#e39f79',
  90: '#b8d4da',
  92: '#b43f1a',
  93: '#ece0d2',
  94: '#285774',
  95: '#212127',
  96: '#fbfaf3',
  98: '#e8dfd7',
  99: '#337886',
  41: '#183152',
  45: '#161b26',
  44: '#213e49',
  43: '#a13c20',
  40: '#6591b1',
  24: '#252427',
  46: '#efece2',
  61: '#e5e3df',
  0: '#f5ce3e',
  60: '#efece3',
  57: '#f6601c',
  71: '#222f43',
  50: '#cb3427',
  51: '#87222a',
  52: '#f2ce34',
  42: '#326448',
  49: '#101216',
  63: '#222d3b',
  39: '#394355',
  70: '#e6a353',
  62: '#bb2d29',
  23: '#f0efe8',
  58: '#335452',
  59: '#ecebe4',
  56: '#d52e29',
  66: '#f4ede1',
  68: '#24262c',
  69: '#151a1c',
  65: '#9d392e',
  38: '#915137',
  37: '#7c1d2c',
  36: '#674035',
  34: '#395e3e',
  35: '#142e4b',
  31: '#d78834',
  30: '#b53029',
  33: '#205572',
  53: '#384a34',
  29: '#ac8129',
  32: '#cb9c35',
  28: '#1c5559',
  27: '#dd7527',
  26: '#664674',
  25: '#37604e',
  48: '#87224f',
  47: '#91b6c2',
}
function rand(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}
function wood(dark) {
  return surface(1024, 256, (c, w, h) => {
    const rnd = rand(94)
    c.fillStyle = dark ? '#9d6240' : '#e6c191'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 2400; i++) {
      let y = rnd() * h,
        length = 30 + rnd() * 900,
        x = rnd() * w - 300
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(
        x + 130,
        y + rnd() * 3,
        x + length - 120,
        y - 1 - rnd() * 3,
        x + length,
        y + 2 * rnd()
      )
      c.lineWidth = 0.26 + rnd() ** 4 * 2.1
      c.strokeStyle =
        rnd() < 0.52
          ? 'rgba(91,50,15,' + rnd() * 0.12 + ')'
          : 'rgba(255,251,216,' + rnd() * 0.23 + ')'
      c.stroke()
    }
    for (let i = 1; i < 5; i++) {
      c.fillStyle = rnd() < 0.5 ? '#edc49711' : '#fff1c211'
      c.fillRect(0, i * 52, w, 51)
    }
  })
}
function spine(item, bg) {
  return surface(144, 864, (c, w, h) => {
    const light = new T.Color(bg).getHSL({}).l > 0.45,
      ink = light ? '#272722' : '#fffaef'
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    let band = c.createLinearGradient(0, 0, w, 0)
    for (let [n, col] of [
      [0, '#0005'],
      [0.09, '#fff2'],
      [0.23, '#fff0'],
      [0.7, '#0000'],
      [1, '#0006'],
    ])
      band.addColorStop(n, col)
    c.fillStyle = band
    c.fillRect(0, 0, w, h)
    c.save()
    c.translate(w / 2, 42)
    c.rotate(pi / 2)
    c.fillStyle = ink
    c.textAlign = 'left'
    c.font = 'bold 47px Georgia'
    let words = item.title.length > 28 ? lines(c, item.title, 520) : [item.title]
    words
      .slice(0, 3)
      .forEach((line, i) =>
        c.fillText(line, 0, 15 + i * 47 - (Math.min(words.length, 3) - 1) * 23, 515)
      )
    c.font = '600 29px Arial'
    c.fillText(item.author.split(' & ')[0].split(' ').at(-1).toUpperCase(), 549, 10, 154)
    c.restore()
    c.fillStyle = ink
    c.fillRect(27, 775, w - 54, 3)
    c.beginPath()
    c.ellipse(72, 811, 13, 18, 0, 0, tau)
    c.fill()
  })
}
function disc(label, compact = false) {
  return surface(768, 768, c => {
    c.translate(384, 384)
    let gradient = c.createConicGradient(0, 0, 0)
    let cs = compact
      ? [
          '#aebac3',
          '#ebeef1',
          '#a7dbe6',
          '#fff5c1',
          '#ccc1e8',
          '#e9eef4',
          '#9da6b6',
          '#cbd8e6',
          '#f1ead4',
          '#bae6e7',
          '#bbc6db',
          '#aebac3',
        ]
      : [
          '#0d0d10',
          '#2f3033',
          '#111214',
          '#17181a',
          '#485052',
          '#131417',
          '#08090a',
          '#252628',
          '#101012',
          '#434447',
          '#151619',
          '#0d0d10',
        ]
    cs.forEach((v, i) => gradient.addColorStop(i / (cs.length - 1), v))
    c.fillStyle = gradient
    c.beginPath()
    c.arc(0, 0, 384, 0, tau)
    c.fill()
    for (let j = 139; j < 380; j += 3.6) {
      c.strokeStyle = j % 54 < 8 ? '#00000099' : '#ffffff22'
      c.lineWidth = 1.05
      c.beginPath()
      c.arc(0, 0, j, 0, tau)
      c.stroke()
    }
    c.fillStyle = label
    c.beginPath()
    c.arc(0, 0, 134, 0, tau)
    c.fill()
    c.fillStyle = '#f7f2df'
    c.font = 'italic 600 34px Georgia'
    c.textAlign = 'center'
    c.fillText('Stereo', 0, -61)
    c.font = '17px Arial'
    c.fillText('33 ⅓   •   LP', 0, 70)
    c.fillStyle = '#bab8ae'
    c.beginPath()
    c.arc(0, 0, 13, 0, tau)
    c.fill()
  })
}
function letterBack() {
  return surface(710, 470, (c, w, h) => {
    c.fillStyle = '#e8d9be'
    c.fillRect(0, 0, w, h)
    function tri(y, to, col) {
      c.beginPath()
      c.moveTo(0, y)
      c.lineTo(w, y)
      c.lineTo(w / 2, to)
      c.closePath()
      c.fillStyle = col
      c.fill()
      c.strokeStyle = '#ad8e6170'
      c.lineWidth = 2
      c.stroke()
    }
    tri(h, 160, '#f1e3cc')
    c.shadowColor = '#91744d88'
    c.shadowBlur = 9
    c.shadowOffsetY = 4
    tri(0, 296, '#fff4e0')
    c.fillStyle = '#af3926'
    c.beginPath()
    c.arc(355, 263, 45, 0, 7)
    c.fill()
    c.strokeStyle = '#862e23'
    c.lineWidth = 4
    c.beginPath()
    c.arc(355, 263, 36, 0, 7)
    c.stroke()
    c.font = 'italic 50px Georgia'
    c.fillStyle = '#efb389'
    c.fillText('J', 342, 280)
  })
}
export function createShelf(host, options) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-8, 8, 6, -6, 0.1, 180),
    target = new T.Vector3()
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  })
  if (!context) throw Error('WebGL2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.setClearColor(0x000000, 0)
  host.append(canvas)
  const hemi = new T.HemisphereLight(0xfffdf7, 0xe1dbd3, 1.94),
    key = new T.DirectionalLight(0xfff8ec, 2.12),
    fill = new T.DirectionalLight(0xe9efff, 0.57)
  key.position.set(-5, 10, 6)
  key.castShadow = true
  key.shadow.mapSize.setScalar(portrait.matches ? 1024 : 2048)
  Object.assign(key.shadow.camera, {
    top: 10,
    left: -10,
    bottom: -10,
    right: 10,
    near: 0.5,
    far: 36,
  })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.bias = -0.00025
  key.shadow.normalBias = 0.012
  key.shadow.intensity = 0.5
  fill.position.set(2, 5, -4)
  scene.add(hemi, key, fill)
  const planeGeo = new T.PlaneGeometry(1, 1),
    boxGeo = new T.BoxGeometry(1, 1, 1),
    ringGeo = new T.CircleGeometry(1, 80)
  let root,
    objects = [],
    spinners = [],
    arms = [],
    tvScreens = [],
    hits = [],
    page = 0,
    mobile = portrait.matches,
    levels,
    rackW,
    rackD,
    changed = false
  let availH = 0,
    availW = 0,
    w = 0,
    h = 0,
    baseZoom = 1,
    focus = 0,
    panX = 0,
    panY = 0,
    az = 0,
    el = 0,
    zoom = 1,
    goal = {},
    anim = 0,
    last = 0,
    hovered = null,
    visible = true,
    animateEnter = false,
    swapTime = 0
  const materials = new Map(),
    textures = new Map(),
    geometries = new Map(),
    manager = new T.LoadingManager(),
    loader = new T.TextureLoader(manager)
  canvas.style.opacity = '0'
  canvas.style.transition = 'opacity .22s ease'
  let warm = false
  manager.onLoad = () => {
    clearTimeout(reveal)
    if (!warm) {
      warm = true
      canvas.style.opacity = '1'
      options.ready()
    }
    updateMedia()
  }
  // A late album cover should not block the first interaction.
  const reveal = setTimeout(() => {
    if (!warm) {
      warm = true
      canvas.style.opacity = '1'
      options.ready()
    }
  }, 2400)
  const wanted = new Set()
  function clearMaps() {
    for (const [id, map] of textures) {
      if (!/^(?:[bemv]|p[AB]|sp)\d+$/.test(id) || wanted.has(id)) continue
      for (let [key, material] of materials) {
        if (material.map === map) {
          material.dispose()
          materials.delete(key)
        }
      }
      map.dispose()
      textures.delete(id)
    }
  }
  const refresh = () => {
    if (!anim && visible && !document.hidden) anim = requestAnimationFrame(frame)
  }
  function texture(source) {
    let map = new T.CanvasTexture(source)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return map
  }
  function named(k, make) {
    if (!textures.has(k)) textures.set(k, texture(make()))
    return textures.get(k)
  }
  function pic(it) {
    wanted.add(it.id)
    if (!textures.has(it.id)) {
      let tex = loader.load(it.art, refresh, undefined, () => {
        console.warn('Missing artwork', it.id)
      })
      tex.colorSpace = T.SRGBColorSpace
      tex.anisotropy = 4
      textures.set(it.id, tex)
    }
    return textures.get(it.id)
  }
  function mat(color, kind = 'lit') {
    if (color?.isMaterial) return color
    let tex = color?.isTexture ? color : null,
      id = kind + (tex?.uuid || color)
    if (!materials.has(id)) {
      let p = tex ? { map: tex } : { color }
      materials.set(
        id,
        kind === 'print'
          ? new T.MeshBasicMaterial(p)
          : kind === 'flat'
            ? new T.MeshLambertMaterial(p)
            : new T.MeshPhongMaterial({ ...p, specular: 0x151515, shininess: 24 })
      )
    }
    return materials.get(id)
  }
  function sharedMaterial(key, fn) {
    if (!materials.has(key)) materials.set(key, fn())
    return materials.get(key)
  }
  function geometry(key, fn) {
    if (!geometries.has(key)) geometries.set(key, fn())
    return geometries.get(key)
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  function mesh(p, geo, m, x, y, z, shadow = true) {
    let o = new T.Mesh(geo, mat(m))
    o.position.set(x, y, z)
    o.castShadow = shadow
    o.receiveShadow = true
    p.add(o)
    return o
  }
  function box(p, x, y, z, dx, dy, dz, m, r = 0, shadow = true) {
    const geo = r
      ? geometry([dx, dy, dz, r].join('/'), () => new RoundedBoxGeometry(dx, dy, dz, 2, r))
      : boxGeo
    const a = mesh(p, geo, m, x, y, z, shadow)
    if (!r) a.scale.set(dx, dy, dz)
    return a
  }
  function cyl(p, x, y, z, r, ht, m, rb = r, n = 32) {
    const geo = geometry(['o', rb / r, n].join('/'), () => new T.CylinderGeometry(1, rb / r, 1, n))
    const q = mesh(p, geo, m, x, y, z)
    q.scale.set(r, ht, r)
    return q
  }
  function rod(p, a, b, r, m) {
    const d = new T.Vector3().subVectors(new T.Vector3(...b), new T.Vector3(...a)),
      q = cyl(p, ...a, r, d.length(), m, r, 12)
    q.position.addScaledVector(d, 0.5)
    q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
    return q
  }
  function panel(p, x, y, z, a, b, texture, rot = 0, kind = 'flat') {
    const q = mesh(p, planeGeo, mat(texture, kind), x, y, z, false)
    q.scale.set(a, b, 1)
    q.rotation.x = rot
    return q
  }
  function record(p, x, y, z, r, t, flat = true) {
    const q = mesh(p, ringGeo, mat(t, 'print'), x, y, z, false)
    q.scale.set(r, r, 1)
    q.rotation.x = flat ? -pi / 2 : 0
    return q
  }
  function pick(p, id, style = 'lift') {
    p.userData.id = id
    p.userData.style = style
    p.userData.orig = p.position.clone()
    objects.push(p)
    p.traverse(q => {
      if (q.isMesh && !q.userData.nohit) {
        q.userData.owner = p
        hits.push(q)
      }
    })
    return p
  }
  const chromeTex = named('steel', () =>
    surface(256, 32, (c, w, h) => {
      const l = c.createLinearGradient(0, 0, w, 0)
      ;[
        '#8b8f8e',
        '#d8dbdb',
        '#828687',
        '#fcfdfb',
        '#f2f3ef',
        '#424644',
        '#949792',
        '#d3d4cf',
        '#fbfcfb',
        '#959996',
        '#5a5b5a',
        '#e7eae8',
        '#8b8f8e',
      ].forEach((s, i) => l.addColorStop(i / 12, s))
      c.fillStyle = l
      c.fillRect(0, 0, w, h)
    })
  )
  const steel = mat(chromeTex, 'print'),
    alum = new T.MeshPhongMaterial({ color: '#b0b2b1', specular: 0x838385, shininess: 30 })
  const oak = named('oak', () => wood(false)),
    walnut = named('walnut', () => wood(true))
  const rubber = '#292826',
    dark = '#202223'
  const ao = named('ao', () =>
    surface(256, 256, c => {
      let g = c.createRadialGradient(128, 128, 0, 128, 128, 127)
      g.addColorStop(0, '#271606ff')
      g.addColorStop(0.42, '#271914bb')
      g.addColorStop(0.78, '#22171737')
      g.addColorStop(1, '#24170100')
      c.fillStyle = g
      c.fillRect(0, 0, 256, 256)
    })
  )
  function shade(p, x, y, z, a, b, opacity, tex = ao) {
    const id = 'shade' + opacity + tex.uuid
    if (!materials.has(id))
      materials.set(
        id,
        new T.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false })
      )
    const q = panel(p, x, y, z, a, b, materials.get(id), -pi / 2)
    q.userData.nohit = true
    q.renderOrder = 2
    return q
  }
  function contact(x, y, z, dx, dz) {
    shade(root, x, y + 0.007, z, dx * 1.37, dz * 1.25, 0.31)
    shade(root, x + 0.04, y + 0.006, z - 0.1, dx * 1.75, dz * 1.66, 0.13)
  }
  function rack() {
    rackW = mobile ? 7.15 : 13.55
    rackD = mobile ? 2.5 : 2.82
    levels = mobile ? [0.5, 3.19, 5.88] : [0.54, 3.38, 6.22]
    let W = rackW,
      D = rackD,
      top = levels.at(-1)
    const ground = new T.ShadowMaterial({ color: 0x4a4037, opacity: 0.105 })
    let floor = mesh(root, planeGeo, ground, 0, 0, 0, false)
    floor.rotation.x = -pi / 2
    floor.scale.set(55, 40, 1)
    floor.userData.transient = true
    shade(root, 0.32, 0.001, -0.22, W * 1.37, D * 2.15, 0.22)
    shade(root, 0.08, 0.003, 0, W * 1.18, D * 1.45, 0.24)
    for (let x of [-W * 0.34, 0, W * 0.34]) shade(root, x, 0.005, 0, W * 0.51, D * 1.22, 0.13)
    for (let y of levels) {
      box(root, 0, y - 0.092, 0, W, 0.175, D, oak, 0.041)
      box(root, 0, y - 0.079, D / 2 + 0.001, W - 0.07, 0.009, 0.003, '#ca9e6c', 0, false)
      box(root, 0, y - 0.143, D / 2 + 0.001, W - 0.08, 0.01, 0.003, '#c39c72', 0, false)
      for (let x of [-W / 2 + 0.22, W / 2 - 0.22]) {
        box(root, x, y - 0.218, 0, 0.115, 0.1, D - 0.12, alum, 0.018)
      }
      for (let z of [-1, 1])
        box(root, 0, y - 0.215, z * (D / 2 - 0.29), W - 0.41, 0.1, 0.095, alum, 0.012)
    }
    for (let x of [-W / 2 + 0.22, W / 2 - 0.22]) {
      for (let z of [D / 2 - 0.21, -D / 2 + 0.21]) {
        shade(root, x, 0.009, z, 0.88, 0.76, 0.38)
        cyl(root, x, 0.048, z, 0.119, 0.091, rubber)
        cyl(root, x, top / 2 + 0.047, z, 0.075, top + 0.026, steel)
        for (let y of levels) {
          cyl(root, x, y - 0.194, z, 0.106, 0.092, steel)
          cyl(root, x, y + 0.017, z, 0.115, 0.049, steel)
          cyl(root, x, y + 0.037, z, 0.095, 0.023, alum)
        }
        cyl(root, x, top + 0.073, z, 0.084, 0.068, steel)
        cyl(root, x, top + 0.115, z, 0.071, 0.016, alum)
        cyl(root, x, top + 0.125, z, 0.032, 0.005, '#60615f', 0.032, 6)
      }
      for (let y of levels.slice(0, -1))
        for (let d of [0.42, 1.26]) {
          rod(root, [x, y + d, -D / 2 + 0.21], [x, y + d, D / 2 - 0.21], 0.029, alum)
          for (let k of [-1, 1]) cyl(root, x, y + d, k * (D / 2 - 0.21), 0.082, 0.076, steel)
        }
    }
  }
  function book(id, x, y, z, ht = 2.08, angle = 0, mode = 'cover', thick = 0.32, lean = 0) {
    const it = options.find('b' + id)
    if (!it) return
    const H = ht,
      W = ht * (id <= 22 ? 0.705 : 0.665),
      D = thick,
      base = group(root, x, y + 0.002, z)
    base.rotation.y = angle
    const body = group(base)
    let bg =
      colors[id] || ['#e4d9c9', '#295a58', '#9b3e30', '#363143', '#f4f0ea', '#616e86'][id % 6]
    if (mode === 'spine') {
      body.rotation.y = pi / 2
      body.position.y = H * 0.5
      if (lean) {
        body.rotation.order = 'ZYX'
        body.rotation.z = lean
        body.position.y = Math.cos(lean) * H * 0.5 + Math.abs(Math.sin(lean)) * D * 0.5
      }
    } else if (mode === 'flat') {
      body.rotation.order = 'XYZ'
      body.rotation.x = -pi / 2
      body.rotation.z = pi / 2
      body.position.y = D * 0.5
    } else {
      body.position.y = H * 0.5
      body.rotation.x = -0.07
      body.position.z = -0.07
    }
    const paper = named('paper', () =>
      surface(128, 128, c => {
        const r = rand(77)
        for (let i = 0; i < 128; i++) {
          c.fillStyle = 'hsl(41,26%,' + (85 + 10 * r()) + '%)'
          c.fillRect(i, 0, 1, 128)
        }
      })
    )
    box(body, 0.012, 0, 0, W - 0.043, H - 0.045, D - 0.036, paper)
    for (let a of [-1, 1]) box(body, 0, 0, a * (D / 2 - 0.013), W, 0.999 * H, 0.024, bg)
    box(body, -W * 0.5 + 0.013, 0, 0, 0.038, H, D, bg, 0.013)
    wanted.add('sp' + id)
    const s = panel(
      body,
      -W * 0.5 - 0.007,
      0,
      0,
      D,
      H,
      named('sp' + id, () => spine(it, bg))
    )
    s.rotation.y = -pi / 2
    panel(body, 0.002, 0, D * 0.5 + 0.001, W - 0.004, H - 0.003, pic(it))
    const edge = named('bookEdge', () =>
      surface(128, 4, (c, w, h) => {
        let l = c.createLinearGradient(0, 0, w, 0)
        for (let [p, v] of [
          [0, '#14131077'],
          [0.014, '#ffffff44'],
          [0.026, '#0f0b0633'],
          [0.034, '#ffffff22'],
          [0.07, '#ffffff00'],
          [0.95, '#00000000'],
          [1, '#11111122'],
        ])
          l.addColorStop(p, v)
        c.fillStyle = l
        c.fillRect(0, 0, w, h)
      })
    )
    if (mode !== 'spine') {
      if (!materials.has('bookShine'))
        materials.set(
          'bookShine',
          new T.MeshBasicMaterial({ map: edge, transparent: true, depthWrite: false })
        )
      panel(body, 0, 0, D * 0.5 + 0.005, W, H, materials.get('bookShine'))
    }
    if (mode === 'cover') {
      box(body, 0, -H * 0.36, -0.18, 0.4, 0.52, 0.13, '#55473a').rotation.x = 0.26
      contact(x, y, z, W, 0.62)
    } else if (mode === 'spine') contact(x, y, z, D * 1.7, W)
    else if (levels.some(v => Math.abs(v - y) < 0.04)) contact(x, y, z, H, W)
    pick(base, it.id, mode === 'cover' ? 'lift' : mode)
    return base
  }
  function row(ids, x, y, z, th = 0.31, ht = 2.02, tilt = 0) {
    ids.forEach((id, i) => {
      const d = th * (1 + [0.03, -0.08, 0.08, 0, -0.14][i % 5]),
        height = ht * (1 + [0, 0.045, -0.035, 0.008, -0.06, 0.032][i % 6]),
        lean = i === ids.length - 1 ? tilt : 0
      x += d / 2 + (Math.abs(lean) * height) / 2
      book(id, x, y, z + 0.03 * Math.cos(i * 7), height, 0, 'spine', d, lean)
      x += d / 2 + 0.02
    })
    return x
  }
  function stack(ids, x, y, z, size = 1.98) {
    for (let i = 0; i < ids.length; i++) {
      const thick = [0.31, 0.254, 0.34, 0.22, 0.31][i % 5]
      book(
        ids[i],
        x + 0.02 * Math.sin(i * 10),
        y,
        z,
        size - i * 0.045,
        [0.01, -0.09, 0.055, -0.056, 0.02][i % 5],
        'flat',
        thick
      )
      y += thick + 0.007
    }
    return y
  }
  function planter(x, y, z, scale = 1) {
    const pot = group(root, x, y, z)
    pot.scale.setScalar(scale)
    contact(x, y, z, 1.5, 1.35)
    const ceramic = sharedMaterial(
      'ceramic',
      () => new T.MeshPhongMaterial({ color: '#eee9d9', shininess: 16, specular: 0x222222 })
    )
    cyl(pot, 0, 0.415, 0, 0.502, 0.77, ceramic, 0.423, 48)
    cyl(pot, 0, 0.09, 0, 0.434, 0.14, ceramic, 0.395, 48)
    cyl(pot, 0, 0.795, 0, 0.51, 0.065, ceramic, 0.505, 48)
    cyl(pot, 0, 0.83, 0, 0.447, 0.014, '#47311d')
    for (let j = 0; j < 46; j++) {
      let a = (tau * j) / 46
      rod(
        pot,
        [Math.sin(a) * 0.421, 0.112, Math.cos(a) * 0.421],
        [Math.sin(a) * 0.501, 0.773, Math.cos(a) * 0.501],
        0.012,
        ceramic
      )
    }
    const r = rand(441)
    const leafMat = ['#34512d', '#4f742e', '#748b3b', '#385527', '#577734', '#254322'].map(x =>
      sharedMaterial('leaf' + x, () => new T.MeshLambertMaterial({ color: x, side: T.DoubleSide }))
    )
    for (let j = 0; j < 29; j++) {
      const a = j * 2.3999,
        X = Math.cos(a),
        Z = Math.sin(a)
      let reach = j < 11 ? 0.45 + r() * 0.44 : 0.68 + r() * 0.54
      let high = j < 11 ? 2.34 + r() * 0.64 : 1.65 + r() * 0.88
      let spread = 0.104 + 0.126 * r(),
        flop = j < 11 ? 0.47 + r() * 0.31 : 0.82 + r() * 0.59
      const stem = (t, v) => [
        X * (0.07 + reach * t) - Z * v,
        y0(t) - 0.27 * Math.abs(v),
        Z * (0.07 + reach * t) + X * v,
      ]
      const y0 = t => 0.81 + (high - 0.81) * Math.sin(t * 1.63) - flop * Math.pow(t, 4)
      let m = leafMat[j % leafMat.length]
      rod(pot, stem(0, 0), stem(0.42, 0), 0.017, m)
      let pts = [],
        idx = []
      for (let k = 0; k < 14; k++) {
        let t = 0.34 + (k * 0.66) / 13
        let width = spread * Math.max(0, Math.sin((pi * k) / 13)) ** 0.72 * (0.9 + t * 0.15) + 0.001
        for (let f of [-1, 0, 1]) pts.push(...stem(t, width * f))
        if (k > 0) {
          let b = (k - 1) * 3
          idx.push(b, b + 3, b + 4, b, b + 4, b + 1, b + 1, b + 4, b + 5, b + 1, b + 5, b + 2)
        }
      }
      let geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
      geo.setIndex(idx)
      geo.computeVertexNormals()
      mesh(pot, geo, m, 0, 0, 0).userData.transient = true
    }
  }
  function turntable(x, y, z, scale = 1) {
    const p = group(root, x, y, z)
    p.scale.setScalar(scale)
    contact(x, y, z, 3.14 * scale, 2.36 * scale)
    for (let u of [-1.22, 1.22]) for (let v of [-0.9, 0.9]) cyl(p, u, 0.083, v, 0.16, 0.166, rubber)
    box(p, 0, 0.247, 0, 3.08, 0.305, 2.42, walnut, 0.077)
    box(p, 0, 0.39, 0, 3.06, 0.086, 2.4, '#d3d2c8', 0.045)
    box(p, 0, 0.209, 1.215, 2.85, 0.012, 0.005, '#6f432e')
    box(p, -1.075, 0.27, 1.214, 0.58, 0.122, 0.012, '#161a1b', 0.009)
    const brand = named('stereo', () =>
      surface(270, 55, (c, w, h) => {
        c.fillStyle = '#16191b'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#f5f4e8'
        c.font = 'bold 34px Arial'
        c.fillText('STEREO', 13, 41)
        c.fillStyle = '#e05929'
        c.fillRect(220, 15, 23, 23)
      })
    )
    panel(p, -1.075, 0.27, 1.222, 0.56, 0.108, brand)
    const offset = -0.27
    cyl(p, offset, 0.465, 0, 1.052, 0.073, rubber, 1.07, 80)
    cyl(p, offset, 0.524, 0, 1.042, 0.06, steel, 1.04, 80)
    cyl(p, offset, 0.567, 0, 1.026, 0.037, dark, 1.026, 80)
    record(
      p,
      offset,
      0.591,
      0,
      1.021,
      named('vinyl', () => disc('#d13f22'))
    )
    const hub = group(p, offset, 0.597, 0)
    spinners.push(record(hub, 0, 0, 0, 0.33, pic(options.now())))
    cyl(p, offset, 0.615, 0, 0.039, 0.081, alum)
    cyl(p, 1.147, 0.482, -0.689, 0.244, 0.107, '#41423c')
    cyl(p, 1.147, 0.614, -0.689, 0.167, 0.17, steel)
    const arm = group(p, 1.147, 0.735, -0.689)
    arms.push(arm)
    arm.rotation.y = -0.09
    cyl(arm, 0, 0, 0, 0.153, 0.12, '#272824')
    rod(arm, [0, 0, -0.314], [0, 0, 1.05], 0.035, alum)
    rod(arm, [0, 0, 1.05], [-0.174, 0, 1.29], 0.036, alum)
    rod(arm, [0, 0, -0.135], [0, 0, -0.421], 0.098, dark)
    box(arm, -0.207, -0.035, 1.311, 0.122, 0.107, 0.273, '#24231e', 0.018).rotation.y = -0.57
    box(arm, -0.225, -0.103, 1.375, 0.086, 0.034, 0.086, '#d43a1d')
    for (let j = 0; j < 3; j++) {
      const a = 1.29 - j * 0.23
      cyl(p, a, 0.464, 0.914, 0.079, 0.069, j === 0 ? '#da4925' : alum)
    }
    box(p, -1.294, 0.461, 0.95, 0.199, 0.056, 0.18, '#3e3d36', 0.025)
    box(p, -1.294, 0.493, 0.95, 0.147, 0.027, 0.126, alum, 0.01)
    box(p, -1.276, 0.441, 0.674, 0.068, 0.018, 0.053, mat('#ef5322', 'print'))
    pick(p, 'turntable', 'kit')
  }
  function television(x, y, z, scale = 1) {
    const p = group(root, x, y, z)
    p.scale.setScalar(scale)
    p.rotation.y = 0.06
    contact(x, y, z, 2.54 * scale, 1.88 * scale)
    for (let a of [-0.87, 0.87]) box(p, a, 0.09, 0, 0.19, 0.18, 1.09, rubber, 0.036)
    box(p, 0, 1.017, -0.146, 2.37, 1.78, 1.44, '#aba99e', 0.19)
    box(p, 0, 1.019, 0.329, 2.49, 1.865, 1.088, '#d2d0c3', 0.155)
    box(p, 0, 1.021, 0.834, 2.48, 1.838, 0.22, '#e7e6de', 0.115)
    box(p, -0.208, 1.057, 0.946, 1.943, 1.552, 0.101, '#3e413d', 0.122)
    box(p, -0.208, 1.057, 1.007, 1.81, 1.39, 0.057, '#181c1e', 0.106)
    const screen = panel(p, -0.208, 1.057, 1.042, 1.702, 1.285, pic(options.find('v0')), 0, 'print')
    tvScreens.push(screen)
    const glow = named('glass', () =>
      surface(460, 362, (c, w, h) => {
        let g = c.createLinearGradient(0, 0, w * 0.35, h)
        g.addColorStop(0, '#fefeff55')
        g.addColorStop(0.46, '#ffffff0a')
        g.addColorStop(0.47, '#fff0')
        g.addColorStop(1, '#131d2c1f')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        for (let j = 0; j < h; j += 4) {
          c.fillStyle = '#11112228'
          c.fillRect(0, j, w, 1)
        }
        c.globalCompositeOperation = 'destination-over'
        c.fillStyle = '#1d2021'
        c.beginPath()
        c.rect(0, 0, w, h)
        c.roundRect(0, 0, w, h, 45)
        c.fill('evenodd')
      })
    )
    if (!materials.has('glass'))
      materials.set(
        'glass',
        new T.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false })
      )
    panel(p, -0.208, 1.057, 1.047, 1.716, 1.298, materials.get('glass'))
    for (let yy of [1.597, 1.196]) {
      cyl(p, 0.978, yy, 0.961, 0.162, 0.062, '#5f6059').rotation.x = pi / 2
      cyl(p, 0.978, yy, 1.018, 0.132, 0.109, '#3d3e39').rotation.x = pi / 2
      box(p, 0.978, yy, 1.085, 0.029, 0.205, 0.029, '#ddd9cd', 0.01).rotation.z =
        yy > 1.3 ? -0.52 : 0.8
    }
    for (let n = 0; n < 11; n++)
      box(p, 0.976, 0.369 + n * 0.047, 0.947, 0.307, 0.021, 0.009, '#50524e')
    for (let j = 0; j < 13; j++)
      box(p, 1.186, 1.49, -0.684 + j * 0.052, 0.012, 0.367, 0.023, '#54564e')
    box(p, 0.976, 0.93, 0.963, 0.117, 0.052, 0.029, mat('#ef4a27', 'print'), 0.008)
    box(p, -0.19, 0.195, 0.955, 0.34, 0.04, 0.02, '#73746c', 0.004)
    pick(p, 'tv', 'kit')
  }
  function sleeve(it, x, y, z, size = 1.8, angle = 0, extend = 0.21, cd = false) {
    const p = group(root, x, y, z)
    p.rotation.y = angle
    contact(x, y, z, size * 1.07, 0.71)
    const body = group(p, 0, size / 2, -0.075)
    body.rotation.x = -0.086
    const art = pic(it)
    const label = named('plastic' + cd, () => disc('#d9542c', cd))
    if (extend) {
      let cx = size * extend
      record(body, cx, 0, -0.119, size * 0.488, label, false)
      record(body, cx, 0, -0.115, size * 0.158, art, false)
    }
    box(body, 0, 0, 0, size, size, 0.108, cd ? '#9a9ea0' : dark, 0.016)
    if (cd) {
      const plain = named('cdcase' + it.id, () =>
        surface(512, 512, (c, w, h) => {
          c.fillStyle = '#191a19'
          c.fillRect(0, 0, w, h)
          c.font = '31px DM,Arial'
          c.fillStyle = '#faf8eb'
          c.fillText(it.title, 56, 466, 408)
          c.fillStyle = '#ff7243'
          c.beginPath()
          c.arc(465, 453, 9, 0, 7)
          c.fill()
        })
      )
      panel(body, 0, 0, 0.058, size * 0.992, size * 0.992, plain)
      const ph = it.id === 'v0' ? size * 0.784 : size * 0.788,
        pw = it.id === 'v0' ? ph : ph * 0.579
      panel(body, 0, size * 0.069, 0.064, pw, ph, art, 0, 'print')
      box(body, -size * 0.453, 0, 0.061, 0.055, size, 0.022, '#434643')
    } else panel(body, 0, 0, 0.057, size * 0.994, size * 0.994, art)
    box(body, 0, -size * 0.459, -0.195, 0.45, 0.12, 0.33, '#cbb395', 0.032)
    pick(p, it.id)
  }
  function mail(it, x, y, z, size = 1.99, angle = 0.04, back = false) {
    const p = group(root, x, y, z)
    p.rotation.y = angle
    const body = group(p, 0, size * 0.338, 0.01)
    body.rotation.x = -0.23
    contact(x, y, z, size, 0.63)
    for (let j = 0; j < 3; j++)
      box(
        body,
        0,
        0.1 - 0.046 * j,
        -0.178 + j * 0.067,
        size * (0.984 + j * 0.006),
        size * 0.667,
        0.053,
        ['#bca485', '#f9eed8', '#d0bfa7'][j],
        0.016
      ).rotation.z = (j - 1) * 0.04
    panel(body, 0, 0.011, -0.016, size, size * 0.667, back ? named('back', letterBack) : pic(it))
    box(body, 0, -size * 0.33, -0.14, size * 1.02, 0.109, 0.55, walnut, 0.041)
    pick(p, it.id)
  }
  function pile(it, x, y, z, size = 1.72) {
    let p = group(root, x, y, z)
    p.rotation.y = -0.09
    for (let i = 0; i < 4; i++)
      box(
        p,
        0,
        0.038 + i * 0.05,
        0,
        size,
        0.051,
        size * 0.67,
        ['#ddc395', '#f5eeda', '#ddcfb6', '#e7decc'][i]
      ).rotation.y = [-0.12, 0.08, -0.14, 0][i]
    panel(p, 0, 0.215, 0, size, size * 0.67, named('back', letterBack), -pi / 2)
    contact(x, y, z, size, size * 0.66)
    pick(p, it.id, 'flat')
  }
  // A beveled frame, paper mat and small folding easel. Each print opens the
  // full-resolution album, but only the small print texture is needed here.
  function framedPhoto(id, x, y, z, H, angle, finish = '#473121') {
    const it = options.find('p' + id)
    if (!it) return
    const W = (H - 0.34) * it.ratio + 0.34
    const p = group(root, x, y, z)
    p.rotation.y = angle
    const body = group(p, 0, H / 2, -0.08)
    body.rotation.x = -0.14
    box(body, 0, 0, -0.042, W, H, 0.107, finish, 0.021)
    box(body, 0, 0, 0.025, W - 0.1, H - 0.1, 0.029, '#fcf6eb', 0.012)
    for (let side of [-1, 1]) {
      box(body, (side * (W - 0.069)) / 2, 0, 0.044, 0.069, H, 0.078, finish, 0.008)
      box(body, 0, (side * (H - 0.069)) / 2, 0.044, W - 0.124, 0.069, 0.078, finish, 0.009)
      box(body, (side * (W - 0.154)) / 2, 0, 0.048, 0.016, H - 0.14, 0.029, '#c2995c', 0.003)
      box(body, 0, (side * (H - 0.154)) / 2, 0.048, W - 0.14, 0.016, 0.029, '#c2995c', 0.003)
    }
    box(body, 0, 0.018, 0.043, W - 0.303, H - 0.303, 0.008, '#d7cebc')
    panel(body, 0, 0.018, 0.049, W - 0.34, H - 0.34, pic(it), 0, 'print')
    box(p, 0, H * 0.248, -0.436, 0.29, H * 0.552, 0.05, finish, 0.012).rotation.x = 0.4
    contact(x, y, z - 0.1, W, 0.61)
    pick(p, it.id)
  }

  // Keep the first arrangement curated, then spread series across later
  // shelves. The same order is split into groups of ten on small displays.
  const front = [
    41, 45, 44, 43, 71, 70, 40, 24, 46, 51, 73, 89, 93, 49, 61, 42, 81, 57, 38, 63, 68, 76, 50, 59,
    69, 75, 60, 84, 90, 96,
  ]
  const more = options
    .list('books')
    .map(it => Number(it.id.slice(1)))
    .filter(id => !front.includes(id))
  const order = [...front]
  while (more.length) order.push(more.shift(), ...(more.length ? [more.pop()] : []))
  function mixed() {
    const [low, mid, top] = levels
    const count = mobile ? 10 : 30
    let cursor = page * count
    const take = n => {
      const ids = order.slice(cursor, cursor + n)
      cursor += n
      return ids
    }
    const albums = options.list('music'),
      letters = options.list('letters')
    const portraits = ['A12', 'A16', 'A19'],
      prints = ['B15', 'B10', 'B18', 'B04', 'B06', 'B16', 'B14', 'B08', 'B02']
    const photo = prints[page % prints.length],
      portrait = portraits[page % portraits.length]
    const letter = letters[(page * 2) % letters.length],
      other = letters[(page * 2 + 1) % letters.length]
    const lp = albums[(page * 3) % albums.length],
      otherLP = albums[(page * 3 + 1) % albums.length]
    if (!mobile) {
      planter(-5.62, top, -0.12, 1.03)
      book(take(1)[0], -4.08, top, 0.28, 2.21, 0.21, 'cover', 0.32)
      row(take(5), -3.24, top, 0.018, 0.337, 2.03, -0.16)
      book(take(1)[0], -0.53, top, 0.23, 2.21, 0.205, 'cover', 0.307)
      turntable(1.97, top, 0.01, 0.995)
      television(4.925, top, 0.005, 1.036)
      framedPhoto(portrait, -5.18, mid, 0.54, 2.16, 0.26)
      row(take(6), -4.08, mid, 0.16, 0.286, 1.94, -0.138)
      book(take(1)[0], -1.21, mid, 0.42, 2.0, 0.16)
      framedPhoto(photo, 0.701, mid, 0.47, photo === 'B15' ? 1.66 : 2.06, 0.2, '#24201d')
      row(take(6), 2.02, mid, 0.134, 0.302, 1.91, -0.115)
      framedPhoto(['B16', 'B01', 'B09'][page % 3], 5.197, mid, 0.39, 2.015, 0.038, '#84532e')
      row(take(6), -6.14, low, 0.195, 0.261, 1.94, -0.135)
      book(take(1)[0], -3.57, low, 0.45, 1.947, 0.18)
      const y = stack(take(3), -1.73, low, 0.25, 1.86)
      pile(letter, -1.7, y, 0.27, 1.616)
      mail(other, 0.291, low, 0.43, 1.92, 0.127)
      sleeve(lp, 2.405, low, 0.27, 1.865, 0.15, 0.313)
      sleeve(otherLP, 4.928, low, 0.23, 1.825, 0.114, 0.253)
    } else {
      planter(-2.51, top, -0.15, 0.828)
      book(take(1)[0], -1.18, top, 0.19, 2.07, 0.177)
      row(take(5), -0.423, top, 0, 0.304, 1.94, -0.15)
      book(take(1)[0], 2.27, top, 0.22, 2.04, 0.159)
      turntable(-2.009, mid, 0, 0.779)
      framedPhoto(portrait, 0.094, mid, 0.47, 1.946, 0.146)
      television(2.113, mid, 0, 0.863)
      framedPhoto(photo, -2.15, low, 0.34, photo === 'B15' ? 1.51 : 1.884, 0.23, '#2c2522')
      const y = stack(take(3), -0.205, low, 0.155, 1.704)
      mail(letters[page % letters.length], -0.215, y, 0.244, 1.58, 0.13)
      sleeve(lp, 1.749, low, 0.21, 1.67, 0.17, 0.319)
    }
  }

  const media = options.media
  const filmTexture = new T.VideoTexture(media)
  filmTexture.colorSpace = T.SRGBColorSpace
  function updateMedia() {
    const it = options.now()
    spinners.forEach(s => {
      s.material = mat(pic(it), 'print')
    })
    const item = it.type === 'reels' ? it : options.find('v0')
    const ar = media.videoWidth / media.videoHeight
    const screenMap = it.type === 'reels' && media.readyState >= 2 ? filmTexture : pic(item)
    tvScreens.forEach(s => {
      s.material = mat(screenMap, 'print')
      const ratio =
        screenMap === filmTexture ? ar : screenMap.image?.width / screenMap.image?.height
      s.scale.x = ratio < 0.85 ? 1.28 * ratio : 1.701
      s.scale.y = ratio > 1.4 ? 1.701 / ratio : 1.285
    })
    refresh()
  }
  function clean() {
    if (!root) return
    scene.remove(root)
    root.traverse(o => {
      if (o.userData.transient) {
        if (o.isMesh && o.material.isShadowMaterial) o.material.dispose()
        else o.geometry?.dispose()
      }
    })
    objects = []
    hits = []
    arms = []
    spinners = []
    tvScreens = []
    hovered = null
    options.tip(null)
  }
  function build(pageNo = 0, animate = true) {
    clean()
    wanted.clear()
    root = group(scene)
    rack()
    const max = Math.max(1, Math.ceil(order.length / (mobile ? 10 : 30)))
    page = Math.min(max - 1, pageNo)
    options.pages(page, max)
    mixed()
    updateMedia()
    clearMaps()
    renderer.shadowMap.needsUpdate = true
    animateEnter = animate && !reduce
    swapTime = performance.now()
    resize(false)
    reset(!animate)
    refresh()
  }
  function size() {
    w = host.clientWidth
    h = host.clientHeight
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      mobile ? 2 : 1.8,
      Math.sqrt(3300000 / (w * h))
    )
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    const head = document.querySelector('header').offsetHeight,
      foot = document.querySelector('footer').offsetHeight
    focus = (head - foot) / 2
    const fh = h - head - foot,
      desktopHeight = levels.at(-1) + 2.21
    availH = fh + (mobile ? 12 : 0)
    availW = w - (mobile ? 19 : 46)
    const elev = mobile ? 0.253 : 0.3,
      theta = mobile ? 0.267 : 0.377
    let height =
      desktopHeight * Math.cos(elev) +
      (rackW * Math.sin(theta) + rackD * Math.cos(theta)) * Math.sin(elev)
    let width = rackW * Math.cos(theta) + rackD * Math.sin(theta)
    baseZoom = Math.max(
      8,
      Math.min(
        (w - (mobile ? 16 : 30)) / (width * (mobile ? 1.02 : 1.06)),
        (fh + (mobile ? 14 : 22)) / (height * (mobile ? 1.015 : 1.035))
      )
    )
    if (!mobile && h >= 550) {
      baseZoom *= 0.992
      focus += Math.max(9, (h - height * baseZoom) * 0.082)
    }
    if (mobile) focus += Math.max(13, (h - height * baseZoom) * 0.12)
    if (h < 550) baseZoom = Math.max(baseZoom, Math.min((w / width) * 0.73, (fh + 35) / height))
  }
  function resize(refit = true) {
    if (refit && mobile !== portrait.matches) {
      const first = page * (mobile ? 10 : 30)
      mobile = portrait.matches
      build(Math.floor(first / (mobile ? 10 : 30)), false)
      return
    }
    size()
    refresh()
  }
  function reset(force = false) {
    goal = { az: mobile ? 0.267 : 0.377, el: mobile ? 0.253 : 0.3, zoom: 1, x: 0, y: 0 }
    az = ((((az + 3 * pi) % tau) + tau) % tau) - pi
    if (force === true || reduce) {
      az = goal.az
      el = goal.el
      zoom = goal.zoom
      panX = panY = 0
    }
    refresh()
  }
  function setView() {
    const height =
      (levels.at(-1) + 2.21) * Math.cos(el) +
      (rackW * Math.abs(Math.sin(az)) + rackD * Math.abs(Math.cos(az))) * Math.sin(el)
    const width = rackW * Math.abs(Math.cos(az)) + rackD * Math.abs(Math.sin(az))
    const z = Math.min(baseZoom, availH / height, availW / width) * zoom,
      a = w / (2 * z),
      b = h / (2 * z),
      x = panX / z,
      y = (panY + focus) / z
    camera.left = -a - x
    camera.right = a - x
    camera.top = b + y
    camera.bottom = -b + y
    camera.updateProjectionMatrix()
    target.set(0, (levels.at(-1) + (mobile ? 1.93 : 1.853)) / 2, 0)
    camera.position
      .set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
      .multiplyScalar(40)
      .add(target)
    camera.lookAt(target)
    camera.updateMatrixWorld()
  }
  function frame(t) {
    anim = 0
    if (!visible || document.hidden) return
    if (!media.paused && t - last < 30 && !pts.size) {
      refresh()
      return
    }
    let dt = clamp((t - last) / 1000, 0.002, 0.055)
    last = t
    let lerp = reduce ? 1 : 1 - Math.exp(-dt * 17),
      more = false
    function mix(a, b, rate = lerp) {
      if (Math.abs(a - b) < 0.00024) return b
      more = true
      return a + (b - a) * rate
    }
    az = mix(az, goal.az)
    el = mix(el, goal.el)
    zoom = mix(zoom, goal.zoom)
    panX = mix(panX, goal.x)
    panY = mix(panY, goal.y)
    setView()
    const play = !media.paused && !media.ended
    const bl = animateEnter ? clamp((t - swapTime) / 380, 0, 1) : 1
    for (let [i, o] of objects.entries()) {
      let st = o.userData.style,
        p = o.userData.orig,
        over = o === hovered
      let lift = over && !reduce ? (st === 'kit' ? 0.037 : st === 'flat' ? 0.062 : 0.141) : 0
      o.position.y = mix(o.position.y, p.y + lift)
      o.position.z = mix(o.position.z, p.z + (over && !reduce && st !== 'kit' ? 0.123 : 0))
      if (animateEnter) {
        let a = clamp((bl - Math.min(i * 0.016, 0.24)) / 0.76, 0, 1)
        o.scale.y = 1 - Math.pow(1 - a, 3) * 0.245
      }
    }
    if (animateEnter && bl < 1) more = true
    else animateEnter = false
    arms.forEach(
      o => (o.rotation.y = mix(o.rotation.y, play ? -0.522 : -0.09, reduce ? 1 : dt * 7.1))
    )
    if (play && !reduce) for (let m of spinners) m.rotation.z -= dt * 1.9
    if (!animateEnter && changed) {
      renderer.shadowMap.needsUpdate = true
      changed = false
    }
    if (bl < 1) changed = true
    renderer.render(scene, camera)
    if (more || (play && (!reduce || options.now().type === 'reels'))) refresh()
  }
  const rc = new T.Raycaster(),
    cursor = new T.Vector2()
  function hit(x, y) {
    cursor.set((x / w) * 2 - 1, 1 - (y / h) * 2)
    rc.setFromCamera(cursor, camera)
    return rc.intersectObjects(hits, false)[0]?.object.userData.owner
  }
  function unhover() {
    hovered = null
    host.classList.remove('hit')
    options.tip(null)
    refresh()
  }
  function hover(e) {
    if (touch || e.pointerType === 'touch') return
    let o = hit(e.clientX, e.clientY)
    if (hovered !== o) {
      hovered = o
      host.classList.toggle('hit', !!o)
      refresh()
    }
    options.tip(o?.userData.id, e.clientX, e.clientY)
  }
  const pts = new Map()
  let down,
    dist = 0,
    mid,
    dragged = false,
    pan = false
  function pinch() {
    let [a, b] = [...pts.values()]
    return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 }
  }
  function movePan(dx, dy) {
    goal.x = clamp(goal.x + dx, -w * 0.42 * goal.zoom, w * 0.42 * goal.zoom)
    goal.y = clamp(goal.y + dy, -h * 0.36 * goal.zoom, h * 0.36 * goal.zoom)
    refresh()
  }
  function zoomBy(factor, x = w * 0.5, y = h * 0.5) {
    let old = goal.zoom
    goal.zoom = clamp(old * factor, 0.63, 3.34)
    let d = 1 - goal.zoom / old
    movePan((x - w / 2 - goal.x) * d, (y - h / 2 - goal.y) * d)
    if (goal.zoom < 1.02) {
      goal.x = 0
      goal.y = 0
    }
    unhover()
  }
  host.addEventListener('contextmenu', e => e.preventDefault())
  host.addEventListener('pointerdown', e => {
    const { clientX: x, clientY: y, pointerId: id } = e
    host.setPointerCapture(id)
    pts.set(id, { x, y })
    if (pts.size === 1) {
      down = { x, y, obj: hit(x, y) }
      dragged = false
      pan = e.button !== 0 || e.shiftKey
    } else if (pts.size === 2) {
      dragged = true
      mid = pinch()
      dist = mid.d
    }
    unhover()
  })
  host.addEventListener('pointermove', e => {
    const { clientX: x, clientY: y, pointerId: id } = e
    if (!pts.has(id)) {
      if (!pts.size) hover(e)
      return
    }
    const prev = pts.get(id)
    pts.set(id, { x, y })
    if (Math.hypot(x - down.x, y - down.y) > 6) dragged = true
    if (pts.size === 2) {
      let q = pinch()
      if (dist > 0) zoomBy(q.d / dist, q.x, q.y)
      movePan(q.x - mid.x, q.y - mid.y)
      mid = q
      dist = q.d
    } else if (dragged) {
      if (pan) movePan(x - prev.x, y - prev.y)
      else {
        goal.az -= (x - prev.x) * (mobile ? 0.008 : 0.0057)
        goal.el = clamp(goal.el + (y - prev.y) * 0.0045, 0.065, 1.19)
      }
      refresh()
    }
  })
  function end(e) {
    if (!pts.has(e.pointerId)) return
    pts.delete(e.pointerId)
    if (!dragged && down?.obj && e.type === 'pointerup' && !pan) {
      unhover()
      options.open(down.obj.userData.id)
    }
    if (!pts.size) down = null
  }
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'])
    host.addEventListener(k, end)
  host.addEventListener('pointerleave', unhover)
  host.addEventListener(
    'wheel',
    e => {
      e.preventDefault()
      zoomBy(
        Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -120, 120) * 0.0018),
        e.clientX,
        e.clientY
      )
    },
    { passive: false }
  )
  host.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') goal.az += 0.22
    else if (e.key === 'ArrowRight') goal.az -= 0.22
    else if (e.key === 'ArrowDown') goal.el = clamp(goal.el - 0.08, 0.065, 1.19)
    else if (e.key === 'ArrowUp') goal.el = clamp(goal.el + 0.08, 0.065, 1.19)
    else if (e.key === '+' || e.key === '=') zoomBy(1.18)
    else if (e.key === '-') zoomBy(1 / 1.18)
    else if (e.key === 'Home') reset()
    else return
    e.preventDefault()
    refresh()
  })
  window.addEventListener('resize', () => resize())
  document.addEventListener('visibilitychange', refresh)
  canvas.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true
    refresh()
  })
  build(0, false)
  return {
    build,
    reset,
    zoomBy,
    updateMedia,
    active(state) {
      visible = state
      if (state) {
        resize()
        refresh()
      }
    },
    refresh,
  }
}
