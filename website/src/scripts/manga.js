;(function () {
  const book = document.querySelector('#stage').dataset.book
  const title = document.querySelector('#hud-title').textContent
  const BASE = '/assets/manga/' + book + '/'
  var motionOff = matchMedia('(prefers-reduced-motion: reduce)').matches
  var DUR = motionOff ? 0 : 380
  var memory = 'jack-room-manga-' + book
  var saved = null
  try {
    saved = JSON.parse(localStorage.getItem(memory))
  } catch (e) {}
  var exit = document.querySelector('.hud-back')
  if (parent !== window)
    exit.onclick = function (e) {
      e.preventDefault()
      parent.postMessage('close-reading', location.origin)
    }

  var IDLE = 3000
  var MQ_MOBILE = '(max-width: 640px)'

  var stage = document.getElementById('stage')
  var hud = document.getElementById('hud')
  var bottombar = document.getElementById('bottombar')
  var progFill = document.getElementById('progress-fill')
  var counter = document.getElementById('page-counter')
  var loader = document.getElementById('loader')
  var loaderFill = document.getElementById('loader-fill')
  var thumbStrip = document.getElementById('thumb-strip')
  var thumbBtn = document.getElementById('thumb-toggle')
  var kbdHint = document.getElementById('kbd-hint')
  var zonePrev = document.getElementById('zone-prev')
  var zoneNext = document.getElementById('zone-next')

  var pages = []
  var slides = []
  var mobilePanels = []
  var fileStartLogical = []
  var logicalToFile = []
  var thumbEls = []
  var current = 0
  var busy = false
  var thumbsOpen = false
  var idleTimer = null
  var mobileMode = false
  var scrollNavLock = false
  var io = null
  var mobileTouch = { x0: 0, t0: 0, idx0: 0, active: false }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v))
  }
  function logicalCount() {
    return mobileMode ? mobilePanels.length : pages.length
  }

  function setMobileClass(on) {
    document.documentElement.classList.toggle('reader-mobile', on)
    document.body.classList.toggle('reader-mobile', on)
  }

  function wake() {
    clearTimeout(idleTimer)
    hud.classList.remove('hide')
    bottombar.classList.remove('hide')
    idleTimer = setTimeout(function () {
      if (!thumbsOpen && !mobileMode) {
        hud.classList.add('hide')
        bottombar.classList.add('hide')
      }
    }, IDLE)
  }
  document.addEventListener('mousemove', wake, { passive: true })
  document.addEventListener('keydown', wake, { passive: true })
  document.addEventListener('touchstart', wake, { passive: true })
  document.addEventListener('click', wake, { passive: true })

  function clearStageAndState() {
    stage.innerHTML = ''
    slides = []
    mobilePanels = []
    fileStartLogical = []
    logicalToFile = []
    thumbEls = []
    while (thumbStrip.firstChild) thumbStrip.removeChild(thumbStrip.firstChild)
    if (io) {
      io.disconnect()
      io = null
    }
  }

  function assetUrl(name) {
    return BASE + encodeURIComponent(name)
  }
  function cssUrl(u) {
    return 'url(' + JSON.stringify(u) + ')'
  }

  function buildThumbnails(list) {
    list.forEach(function (_, i) {
      var t = document.createElement('button')
      t.className = 'thumb'
      // One small sprite for the page tray, never all the full-resolution pages.
      t.setAttribute('aria-label', 'Spread ' + (i + 1))
      t.style.backgroundImage = 'url(/media/' + book + '-pages.webp)'
      t.style.backgroundPosition = (i % 6) * 20 + '% ' + (Math.floor(i / 6) * 100) / 6 + '%'
      t.addEventListener(
        'click',
        (function (fileIdx) {
          return function () {
            goToFile(fileIdx)
            toggleThumbs(false)
          }
        })(i)
      )
      thumbStrip.appendChild(t)
      thumbEls.push(t)
    })
  }

  function buildDesktop(list) {
    var frag = document.createDocumentFragment()
    list.forEach(function (name, i) {
      var div = document.createElement('div')
      div.className = 'slide'
      div.style.cssText = 'transform:translateX(100%);opacity:0;'

      var img = document.createElement('img')
      img.dataset.url = assetUrl(name)
      if (i < 2) img.src = img.dataset.url
      img.alt = title + ' spread ' + (i + 1) + ' of ' + list.length
      img.decoding = 'async'
      img.loading = i < 2 ? 'eager' : 'lazy'
      img.draggable = false

      div.appendChild(img)
      frag.appendChild(div)
      slides.push(div)
    })
    stage.appendChild(frag)
    list.forEach(function (_, i) {
      fileStartLogical[i] = i
      logicalToFile[i] = i
    })
  }

  function buildMobile(list) {
    var frag = document.createDocumentFragment()
    var logical = 0

    list.forEach(function (name, fileIdx) {
      fileStartLogical[fileIdx] = logical

      function pushPanel(el) {
        el.dataset.logical = String(logical)
        el.dataset.file = String(fileIdx)
        frag.appendChild(el)
        mobilePanels.push(el)
        logicalToFile[logical] = fileIdx
        logical++
      }

      if (fileIdx === 0) {
        var cover = document.createElement('div')
        cover.className = 'mobile-page cover'
        var cimg = document.createElement('img')
        cimg.className = 'full-img'
        cimg.src = assetUrl(name)
        cimg.alt = title + ' cover'
        cimg.decoding = 'async'
        cimg.loading = 'eager'
        cimg.draggable = false
        cover.appendChild(cimg)
        pushPanel(cover)
        return
      }

      var bg = cssUrl(assetUrl(name))

      var left = document.createElement('div')
      left.className = 'mobile-page'
      var leftBg = document.createElement('div')
      leftBg.className = 'half-bg half-bg-left'
      leftBg.dataset.bg = bg
      leftBg.setAttribute('role', 'img')
      leftBg.setAttribute('aria-label', title + ' page ' + (fileIdx + 1) + ' · left half')
      left.appendChild(leftBg)
      pushPanel(left)

      var right = document.createElement('div')
      right.className = 'mobile-page'
      var rightBg = document.createElement('div')
      rightBg.className = 'half-bg half-bg-right'
      rightBg.dataset.bg = bg
      rightBg.setAttribute('role', 'img')
      rightBg.setAttribute('aria-label', title + ' page ' + (fileIdx + 1) + ' · right half')
      right.appendChild(rightBg)
      pushPanel(right)
    })

    stage.appendChild(frag)

    io = new IntersectionObserver(
      function (entries) {
        if (scrollNavLock || busy) return
        var best = null
        var bestRatio = 0
        entries.forEach(function (en) {
          if (en.isIntersecting && en.intersectionRatio > bestRatio) {
            bestRatio = en.intersectionRatio
            best = en.target
          }
        })
        if (!best || bestRatio < 0.45) return
        var idx = parseInt(best.dataset.logical, 10)
        if (idx !== current && !isNaN(idx)) {
          current = idx
          syncUI()
          preload()
        }
      },
      { root: stage, threshold: [0, 0.25, 0.5, 0.75, 1] }
    )
    mobilePanels.forEach(function (p) {
      io.observe(p)
    })
  }

  function build(list, useMobile) {
    clearStageAndState()
    mobileMode = useMobile
    setMobileClass(useMobile)
    buildThumbnails(list)
    if (useMobile) buildMobile(list)
    else buildDesktop(list)
  }

  function toggleThumbs(force) {
    thumbsOpen = force !== undefined ? !!force : !thumbsOpen
    thumbStrip.classList.toggle('open', thumbsOpen)
    thumbBtn.textContent = thumbsOpen ? 'Close' : 'Pages'
    if (thumbsOpen) {
      wake()
      var fi = logicalToFile[current]
      var el = thumbEls[fi]
      if (el) el.scrollIntoView({ inline: 'center', behavior: 'smooth' })
    }
  }
  thumbBtn.addEventListener('click', function () {
    toggleThumbs()
  })

  function syncUI() {
    var n = logicalCount()
    var pct = n > 1 ? (current / (n - 1)) * 100 : 100
    progFill.style.width = pct + '%'
    counter.textContent = current + 1 + ' / ' + n
    var activeFile = logicalToFile[current]
    progFill.parentElement.setAttribute('aria-valuenow', Math.round(pct))
    try {
      localStorage.setItem(
        memory,
        JSON.stringify([activeFile, current - fileStartLogical[activeFile]])
      )
    } catch (e) {}

    thumbEls.forEach(function (t, i) {
      t.classList.toggle('active', i === activeFile)
    })
  }

  function goToFile(fileIndex) {
    if (fileIndex < 0 || fileIndex >= pages.length) return
    goTo(fileStartLogical[fileIndex] || 0)
  }

  function snapMobile(index, behavior) {
    var panel = mobilePanels[index]
    if (!panel) return
    stage.scrollTo({ left: panel.offsetLeft, behavior: behavior || 'auto' })
  }

  function goTo(index) {
    var n = logicalCount()
    if (index < 0 || index >= n || index === current) return
    if (!mobileMode && busy) return

    if (mobileMode) {
      busy = true
      scrollNavLock = true
      current = index
      snapMobile(current, motionOff ? 'auto' : 'smooth')
      syncUI()
      preload()
      setTimeout(function () {
        busy = false
        scrollNavLock = false
      }, 420)
      return
    }

    if (busy) return
    busy = true
    var forward = index > current
    var prev = slides[current]
    var next = slides[index]
    current = index
    preload()

    next.style.transition = 'none'
    next.style.transform =
      'perspective(1250px) translateX(' +
      (forward ? 12 : -12) +
      '%) rotateY(' +
      (forward ? -14 : 14) +
      'deg)'
    next.style.opacity = '0'
    next.style.zIndex = '1'

    void next.offsetWidth

    next.style.transformOrigin = forward ? 'left' : 'right'
    prev.style.transformOrigin = forward ? 'right' : 'left'
    var T =
      'transform ' +
      DUR +
      'ms cubic-bezier(0.4,0,0.2,1), ' +
      'opacity ' +
      DUR +
      'ms cubic-bezier(0.4,0,0.2,1)'

    next.style.transition = T
    next.style.transform = 'translateX(0)'
    next.style.opacity = '1'

    prev.style.transition = T
    prev.style.transform =
      'perspective(1250px) translateX(' +
      (forward ? -12 : 12) +
      '%) rotateY(' +
      (forward ? 14 : -14) +
      'deg)'
    prev.style.opacity = '0'
    prev.style.zIndex = '0'

    syncUI()

    setTimeout(function () {
      prev.style.transition = 'none'
      prev.style.transform = forward ? 'translateX(-100%)' : 'translateX(100%)'
      busy = false
    }, DUR + 20)
    preload()
  }

  function next() {
    goTo(current + 1)
  }
  function prev() {
    goTo(current - 1)
  }

  document.addEventListener('keydown', function (e) {
    var maxIdx = logicalCount() - 1
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault()
        next()
        break
      case ' ':
        if (!thumbsOpen) {
          e.preventDefault()
          next()
        }
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault()
        prev()
        break
      case 'Home':
        e.preventDefault()
        goTo(0)
        break
      case 'End':
        e.preventDefault()
        goTo(maxIdx)
        break
      case 'g':
      case 'G':
        toggleThumbs()
        break
      case 'Escape':
        if (thumbsOpen) toggleThumbs(false)
        else exit.click()
        break
    }
  })

  zoneNext.addEventListener('click', next)
  zonePrev.addEventListener('click', prev)
  zoneNext.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') next()
  })
  zonePrev.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') prev()
  })

  // Desktop swipe only (mobile uses native scroll + snap)
  var tx = 0,
    ty = 0
  document.addEventListener(
    'touchstart',
    function (e) {
      if (mobileMode) return
      tx = e.touches[0].clientX
      ty = e.touches[0].clientY
    },
    { passive: true }
  )
  document.addEventListener(
    'touchend',
    function (e) {
      if (mobileMode) return
      var dx = e.changedTouches[0].clientX - tx
      var dy = e.changedTouches[0].clientY - ty
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) next()
        else prev()
      }
    },
    { passive: true }
  )

  function logicalIndexFromScroll() {
    var w = stage.getBoundingClientRect().width || 1
    return clamp(Math.round(stage.scrollLeft / w), 0, logicalCount() - 1)
  }

  // One page per swipe (mobile)
  stage.addEventListener(
    'touchstart',
    function (e) {
      if (!mobileMode || e.touches.length !== 1) return
      // Take over scrolling to avoid iOS momentum “jiggle” + multi-snap skips.
      if (e.cancelable) e.preventDefault()
      mobileTouch.active = true
      mobileTouch.x0 = e.touches[0].clientX
      mobileTouch.t0 = Date.now()
      mobileTouch.idx0 = logicalIndexFromScroll()
      mobileTouch.scroll0 = stage.scrollLeft
      scrollNavLock = true
    },
    { passive: false }
  )

  stage.addEventListener(
    'touchmove',
    function (e) {
      if (!mobileMode || !mobileTouch.active) return
      if (e.cancelable) e.preventDefault()
      var dx = e.touches[0].clientX - mobileTouch.x0
      stage.scrollLeft = mobileTouch.scroll0 - dx
    },
    { passive: false }
  )

  stage.addEventListener(
    'touchend',
    function (e) {
      if (!mobileMode || !mobileTouch.active) return
      if (e.cancelable) e.preventDefault()
      mobileTouch.active = false
      var x1 = e.changedTouches[0].clientX
      var dt = Math.max(1, Date.now() - mobileTouch.t0)
      var dx = x1 - mobileTouch.x0
      var v = dx / dt

      var dir = 0
      if (Math.abs(dx) > 40 || Math.abs(v) > 0.35) dir = dx < 0 ? 1 : -1
      var target = clamp(mobileTouch.idx0 + dir, 0, logicalCount() - 1)
      if (dir === 0 && Math.abs(dx) < 9 && dt < 380) {
        if (x1 < stage.clientWidth * 0.33) target = clamp(current - 1, 0, logicalCount() - 1)
        if (x1 > stage.clientWidth * 0.67) target = clamp(current + 1, 0, logicalCount() - 1)
      }
      if (target === current) snapMobile(current, motionOff ? 'auto' : 'smooth')
      else goTo(target)
      setTimeout(function () {
        scrollNavLock = false
      }, 440)
    },
    { passive: false }
  )

  document.getElementById('progress-track').addEventListener('click', function (e) {
    var r = this.getBoundingClientRect()
    var n = logicalCount()
    goTo(Math.round(((e.clientX - r.left) / r.width) * (n - 1)))
  })

  function preload() {
    if (mobileMode) {
      ;[current - 1, current, current + 1, current + 2].forEach(function (i) {
        if (i < 0 || i >= mobilePanels.length) return
        var pane = mobilePanels[i].querySelector('.half-bg')
        if (pane && !pane.style.backgroundImage) pane.style.backgroundImage = pane.dataset.bg
      })
      return
    }
    ;[current - 1, current, current + 1, current + 2].forEach(function (i) {
      if (i >= 0 && i < slides.length) {
        var img = slides[i].querySelector('img')
        if (img && !img.hasAttribute('src')) img.src = img.dataset.url
        if (img) img.loading = 'eager'
      }
    })
  }

  fetch(BASE + 'manifest.json')
    .then(function (r) {
      if (!r.ok) throw new Error('manifest')
      return r.json()
    })
    .then(function (data) {
      pages = data.pages || []
      if (!pages.length) throw new Error('empty')

      build(pages, window.matchMedia(MQ_MOBILE).matches)
      current = 0
      if (
        Array.isArray(saved) &&
        Number.isInteger(saved[0]) &&
        fileStartLogical[saved[0]] !== undefined
      ) {
        current = fileStartLogical[saved[0]] + (mobileMode && saved[0] && saved[1] === 1 ? 1 : 0)
      }
      preload()
      if (mobileMode && current) snapMobile(current, 'auto')
      if (!mobileMode) {
        var first = slides[current]
        first.style.transition = 'none'
        first.style.transform = 'translateX(0)'
        first.style.opacity = '1'
        first.style.zIndex = '1'
      }

      syncUI()
      loaderFill.style.width = '80%'

      var firstImg = mobileMode
        ? stage.querySelector('.mobile-page.cover img') || stage.querySelector('.mobile-page img')
        : slides[current].querySelector('img')

      function reveal() {
        loaderFill.style.width = '100%'
        setTimeout(function () {
          loader.classList.add('out')
          setTimeout(function () {
            loader.style.display = 'none'
          }, 520)
          wake()
          kbdHint.textContent = mobileMode
            ? 'Swipe to read · Tap Pages to skip ahead'
            : '← → to flip \u00a0·\u00a0 G for page list'
          kbdHint.classList.add('show')
          setTimeout(function () {
            kbdHint.classList.remove('show')
          }, 3500)
          preload()
        }, 180)
      }
      if (firstImg && firstImg.complete) reveal()
      else if (firstImg) {
        firstImg.addEventListener('load', reveal)
        firstImg.addEventListener('error', reveal)
      } else reveal()

      var resizeTimer = null
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer)
        resizeTimer = setTimeout(function () {
          var m = window.matchMedia(MQ_MOBILE).matches
          if (m === mobileMode) return
          var preserveFile = logicalToFile[current] != null ? logicalToFile[current] : 0
          build(pages, m)
          current = fileStartLogical[preserveFile] || 0
          syncUI()
          preload()
          if (mobileMode) {
            var p = mobilePanels[current]
            if (p) stage.scrollTo({ left: p.offsetLeft, behavior: 'auto' })
          } else {
            slides.forEach(function (s, i) {
              s.style.transition = 'none'
              if (i === current) {
                s.style.transform = 'translateX(0)'
                s.style.opacity = '1'
                s.style.zIndex = '1'
              } else {
                s.style.transform = i < current ? 'translateX(-100%)' : 'translateX(100%)'
                s.style.opacity = '0'
                s.style.zIndex = '0'
              }
            })
          }
        }, 220)
      })
    })
    .catch(function (err) {
      console.error(title + ' reader:', err)
      loader.innerHTML =
        '<p style=\"color:#e8a0a0;padding:2rem;text-align:center;font-family:sans-serif\">Unable to load the pages. <a href="" onclick="location.reload()">Try again</a></p>'
    })
})()
